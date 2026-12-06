import { safeValidateUIMessages, type UIMessage } from "ai"
import { z } from "zod/v3"

import { HOME_SECTION_IDS, MAX_MESSAGE_LENGTH } from "@/config/consts"
import { trimChatHistory } from "@/lib/chatbot-history"
import { clientIp, rateLimit } from "@/lib/rate-limit"

const MINUTE = 60_000

// Caps model spend: a turn costs real money and holds an after() task for up to 12s.
export function allowChat(headers: Headers) {
  return rateLimit(
    { key: `chat:${clientIp(headers)}`, limit: 10, windowMs: MINUTE },
    { key: "chat:all", limit: 30, windowMs: MINUTE },
    { key: "chat:day", limit: 500, windowMs: 1440 * MINUTE }
  ).ok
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

export async function parseChatRequest(req: Request) {
  const body = await req.text()
  if (new TextEncoder().encode(body).length > 48_000) {
    throw new Error("Please send a shorter message.")
  }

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
