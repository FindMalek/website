import { siteConfig } from "@/config/site"

export const CHAT_ERROR_FALLBACK = `Something went wrong. Try again, or reach me at ${siteConfig.author.email}.`

const MAX_LENGTH = 200

// A failed request surfaces the response body as the error message. The API
// answers { error: "<sentence>" }; anything else (a proxy page, a network
// error) gets the generic line so raw bodies never reach the visitor.
export function chatErrorMessage(error: Error | undefined) {
  if (!error) return CHAT_ERROR_FALLBACK
  try {
    const body: unknown = JSON.parse(error.message)
    if (
      body &&
      typeof body === "object" &&
      "error" in body &&
      typeof body.error === "string" &&
      body.error.trim() &&
      body.error.length <= MAX_LENGTH
    ) {
      return body.error.trim()
    }
  } catch {}
  return CHAT_ERROR_FALLBACK
}
