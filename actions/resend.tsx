"use server"

import { Resend } from "resend"

import { env } from "@/env"
import { ConversationHistory } from "@/types"

import { siteConfig } from "@/config/site"

import ContactEmailIntroduction from "@/components/app/contact-email-introduction"

export async function sendContactEmailIntroduction(
  email: string,
  name: string,
  contactPurpose: string,
  conversation: ConversationHistory[]
) {
  // new Resend() throws without a key, so build the client per call and
  // report "not sent" when it is missing instead of failing the import.
  if (!env.RESEND_API_KEY) {
    console.warn("Contact email skipped: RESEND_API_KEY is not set")
    return { userEmailSent: false, ownerEmailSent: false }
  }

  try {
    const resend = new Resend(env.RESEND_API_KEY)
    await resend.emails.send({
      from: "Malek Gara-Hellal <no-reply@findmalek.com>",
      to: [email, siteConfig.author.email],
      subject: `We received your email, ${name}`,
      react: (
        <ContactEmailIntroduction
          userName={name}
          userEmail={email}
          contactPurpose={contactPurpose}
          conversation={conversation}
        />
      ),
    })

    return {
      userEmailSent: true,
      ownerEmailSent: true,
    }
  } catch (error) {
    console.error("Error sending email:", error)
    return {
      userEmailSent: false,
      ownerEmailSent: false,
    }
  }
}
