import { siteConfig } from "@/config/site"

export const CHAT_ERROR_FALLBACK = `Something went wrong. Try again, or reach me at ${siteConfig.author.email}.`

const MAX_LENGTH = 200

/**
 * What the visitor can do about a failed request: retry it, wait (rate
 * limited, a retry would fail the same way), or start over (the server
 * refused the history, so resending it would fail forever).
 */
export type ChatErrorKind = "retry" | "rate-limited" | "invalid"

function errorBody(error: Error | undefined): Record<string, unknown> | null {
  if (!error) return null
  try {
    const body: unknown = JSON.parse(error.message)
    return body && typeof body === "object"
      ? (body as Record<string, unknown>)
      : null
  } catch {
    return null
  }
}

// A failed request surfaces the response body as the error message. The API
// answers { error: "<sentence>" }; anything else (a proxy page, a network
// error) gets the generic line so raw bodies never reach the visitor.
export function chatErrorMessage(error: Error | undefined) {
  const message = errorBody(error)?.error
  if (
    typeof message === "string" &&
    message.trim() &&
    message.length <= MAX_LENGTH
  ) {
    return message.trim()
  }
  return CHAT_ERROR_FALLBACK
}

export function chatErrorKind(error: Error | undefined): ChatErrorKind {
  const code = errorBody(error)?.code
  return code === "rate-limited" || code === "invalid" ? code : "retry"
}
