export async function headers() {
  return new Headers({ "x-forwarded-for": "198.51.100.20" })
}
