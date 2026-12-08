import { createHash, timingSafeEqual } from "node:crypto"

import { safeValidateUIMessages, type UIMessage } from "ai"
import { z } from "zod/v3"

import { HOME_SECTION_IDS, MAX_MESSAGE_LENGTH } from "@/config/consts"
import { trimChatHistory } from "@/lib/chatbot-history"
import { clientIp, rateLimit } from "@/lib/rate-limit"

const MINUTE = 60_000

function digest(value: string) {
  return createHash("sha256").update(value).digest()
}

// Lets pnpm eval:chat run its whole dataset against a deployed site.
function hasBypass(headers: Headers) {
  const token = process.env.CHAT_RATE_LIMIT_BYPASS_TOKEN
  const sent = headers.get("x-chat-bypass")
  return !!token && !!sent && timingSafeEqual(digest(token), digest(sent))
}

// Caps model spend: a turn costs real money and holds an after() task for up to 12s.
export function allowChat(headers: Headers) {
  if (hasBypass(headers)) return { ok: true as const }
  return rateLimit(
    { key: `chat:${clientIp(headers)}`, limit: 10, windowMs: MINUTE },
    {
      key: `chat:day:${clientIp(headers)}`,
      limit: 80,
      windowMs: 1440 * MINUTE,
    },
    { key: "chat:all", limit: 30, windowMs: MINUTE },
    { key: "chat:day", limit: 500, windowMs: 1440 * MINUTE }
  )
}

const requestSchema = z.object({
  messages: z.array(z.unknown()).min(1).max(100),
  pageContext: z
    .object({
      route: z.string().startsWith("/").max(200),
      slug: z.string().max(120).optional(),
      // A client on older section ids still gets an answer.
      section: z.enum(HOME_SECTION_IDS).nullable().default(null).catch(null),
    })
    .optional(),
  // Logging fields only: a bad value is dropped, never a failed chat.
  conversationId: z
    .string()
    .regex(/^[A-Za-z0-9_-]{8,64}$/)
    .refine((id) => id !== "test-setup")
    .optional()
    .catch(undefined),
  turn: z.number().int().min(1).max(1000).optional().catch(undefined),
  persona: z
    .enum(["recruiter", "client", "engineer", "visitor"])
    .optional()
    .catch(undefined),
})

const MAX_BODY_BYTES = 48_000

async function readBody(req: Request) {
  const tooLong = new Error("Please send a shorter message.")
  if (Number(req.headers.get("content-length")) > MAX_BODY_BYTES) throw tooLong
  if (!req.body) return ""

  const reader = req.body.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let text = ""
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return text + decoder.decode()
    size += value.byteLength
    if (size > MAX_BODY_BYTES) {
      await reader.cancel()
      throw tooLong
    }
    text += decoder.decode(value, { stream: true })
  }
}

export async function parseChatRequest(req: Request) {
  const body = await readBody(req)

  const parsed = requestSchema.parse(JSON.parse(body))
  const validated = await safeValidateUIMessages({ messages: parsed.messages })
  if (!validated.success) throw new Error("Invalid chat messages.")

  const history = validated.data.filter((message) => message.role !== "system")
  const latest = history.at(-1)
  if (!latest || latest.role !== "user") {
    throw new Error("Please send a message first.")
  }
  if (
    latest.parts.some((part) => part.type !== "text") ||
    !latest.parts.some((part) => part.type === "text" && part.text.trim())
  ) {
    throw new Error("This chat accepts text messages only.")
  }

  const recent: UIMessage[] = trimChatHistory(history).map((message) => ({
    ...message,
    parts: message.parts.filter(
      (part) => part.type === "text" || part.type.startsWith("tool-")
    ),
  }))
  if (
    recent.some(
      (message) =>
        message.role === "user" &&
        message.parts
          .filter((part) => part.type === "text")
          .reduce((length, part) => length + part.text.length, 0) >
          MAX_MESSAGE_LENGTH
    )
  ) {
    throw new Error("Please keep each message under 2,000 characters.")
  }

  const firstUser = recent.findIndex((message) => message.role === "user")
  return {
    messages: recent.slice(firstUser),
    pageContext: parsed.pageContext,
    conversationId: parsed.conversationId,
    turn: parsed.turn,
    persona: parsed.persona,
  }
}
