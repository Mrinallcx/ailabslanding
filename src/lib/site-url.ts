/** Public site URL for metadata, canonical, and structured data (defaults to lcx.ai). */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://lcx.ai";