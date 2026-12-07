"use server"

import { headers } from "next/headers"
import { Resend } from "resend"
import { z } from "zod/v3"

import { env } from "@/env"

import { siteConfig } from "@/config/site"
import { clientIp, rateLimit } from "@/lib/rate-limit"

import ContactEmailIntroduction from "@/components/app/contact-email-introduction"

const contactSchema = z.object({
  email: z.string().trim().email().max(254),
  name: z.string().trim().min(1).max(100),
  contactPurpose: z.string().trim().min(1).max(4000),
  conversation: z
    .array(
      z.object({ role: z.string().max(20), message: z.string().max(4000) })
    )
    .max(40),
  // Bots fill every field; people never see this one.
  website: z.string().max(200).optional(),
})

type ContactInput = z.infer<typeof contactSchema>

const notSent = { userEmailSent: false, ownerEmailSent: false }

// Goes to the owner only, so the endpoint can't mail arbitrary text to arbitrary addresses.
export async function sendContactEmailIntroduction(input: ContactInput) {
  const parsed = contactSchema.safeParse(input)
  if (!parsed.success) return notSent
  if (parsed.data.website) return { userEmailSent: false, ownerEmailSent: true }

  const ip = clientIp(await headers())
  const hour = 60 * 60 * 1000
  const allowed = rateLimit(
    { key: `message:${ip}`, limit: 3, windowMs: hour },
    { key: "message:all", limit: 60, windowMs: hour }
  )
  if (!allowed.ok) return notSent

  if (!env.RESEND_API_KEY) {
    console.warn("Contact email skipped: RESEND_API_KEY is not set")
    return notSent
  }

  const { email, name, contactPurpose, conversation } = parsed.data
  try {
    const { error } = await new Resend(env.RESEND_API_KEY).emails.send({
      from: "Malek Gara-Hellal <no-reply@findmalek.com>",
      to: [siteConfig.author.email],
      replyTo: email,
      subject: `New chat contact from ${name}`,
      react: (
        <ContactEmailIntroduction
          userName={name}
          userEmail={email}
          contactPurpose={contactPurpose}
          conversation={conversation}
        />
      ),
    })
    if (error) throw new Error(error.message)
    return { userEmailSent: false, ownerEmailSent: true }
  } catch (error) {
    console.error("Error sending email:", error)
    return notSent
  }
}
