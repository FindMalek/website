declare global {
  interface Navigator {
    // Network Information API: Chromium only, so every field is optional.
    connection?: { saveData?: boolean; effectiveType?: string }
  }
}

// Save-Data on, or a link Chrome rates as 3g or worse.
export function isConstrainedNetwork() {
  const connection =
    typeof navigator === "undefined" ? undefined : navigator.connection
  if (!connection) return false
  return (
    connection.saveData === true ||
    ["slow-2g", "2g", "3g"].includes(connection.effectiveType ?? "")
  )
}
