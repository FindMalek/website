"use server"

import { headers } from "next/headers"
import { Resend } from "resend"
import { z } from "zod/v3"

import { siteConfig } from "@/config/site"
import { clientIp, rateLimit } from "@/lib/rate-limit"

const messageSchema = z.object({
  message: z.string().trim().min(2, "Write a few words first.").max(4000),
  email: z.string().trim().email("That email doesn't look right."),
  // Bots fill every field; people never see this one.
  website: z.string().optional(),
})

export type SendMessageState =
  | { status: "idle" }
  | { status: "sent" }
  | { status: "error"; message: string; email?: string }

export async function sendMessage(
  _prev: SendMessageState,
  formData: FormData
): Promise<SendMessageState> {
  const parsed = messageSchema.safeParse({
    message: formData.get("message"),
    email: formData.get("email"),
    website: formData.get("website") ?? undefined,
  })
  const email = String(formData.get("email") ?? "")
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0].message, email }
  }
  if (parsed.data.website) return { status: "sent" }

  const ip = clientIp(await headers())
  const hour = 60 * 60 * 1000
  const allowed = rateLimit(
    { key: `message:${ip}`, limit: 3, windowMs: hour },
    { key: "message:all", limit: 60, windowMs: hour }
  )
  if (!allowed.ok) {
    return {
      status: "error",
      message: `That's a lot of messages. Email me at ${siteConfig.author.email} instead.`,
      email,
    }
  }

  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey) {
    return {
      status: "error",
      message: `The form is offline right now. Email me at ${siteConfig.author.email}.`,
      email,
    }
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: "malekgarahellal.com <no-reply@findmalek.com>",
      to: [siteConfig.author.email],
      replyTo: parsed.data.email,
      subject: `New message from ${parsed.data.email}`,
      text: `${parsed.data.message}\n\n--\nFrom ${parsed.data.email} via the message box on ${siteConfig.url}`,
    })
    if (error) throw new Error(error.message)
    return { status: "sent" }
  } catch (error) {
    console.error("send-message failed", error)
    return {
      status: "error",
      message: `Something broke on my side. Email me at ${siteConfig.author.email}.`,
      email,
    }
  }
}
