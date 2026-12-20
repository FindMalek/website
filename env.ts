import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod/v3"

import { aiFallbackModelSchema, aiModelSchema } from "@/config/ai"

// Every secret is optional: the feature behind it degrades (empty section,
// fallback redirect, 503) instead of failing the build or the container.
// Format checks still run when a value is set. See docs/deploy.md.
export const env = createEnv({
  skipValidation: !!process.env.SKIP_ENV_VALIDATION,
  emptyStringAsUndefined: true,
  server: {
    NODE_ENV: z.enum(["development", "production"]),
    SPOTIFY_CLIENT_ID: z.string().min(1).optional(),
    SPOTIFY_CLIENT_SECRET: z.string().min(1).optional(),
    SPOTIFY_USER_ID: z.string().min(1).optional(),
    SPOTIFY_REDIRECT_URI: z.string().url().optional(),
    GITHUB_TOKEN: z.string().startsWith("github_pat_").optional(),
    AI_MODEL: aiModelSchema,
    AI_FALLBACK_MODEL: aiFallbackModelSchema,
    ANTHROPIC_API_KEY: z.string().min(1).optional(),
    GROQ_API_KEY: z.string().min(1).optional(),
    OPENAI_API_KEY: z.string().min(1).optional(),
    RESEND_API_KEY: z.string().startsWith("re_").optional(),
    RXRESUME_API_KEY: z.string().min(1).optional(),
    SITE_NOINDEX: z.enum(["0", "1"]).optional(),
  },
  client: {
    NEXT_PUBLIC_APP_URL: z
      .string()
      .url()
      .default("https://www.malekgarahellal.com"),
    NEXT_PUBLIC_LOGO_DEV_TOKEN: z.string().startsWith("pk_").optional(),
    NEXT_PUBLIC_UMAMI_URL: z.string().url().optional(),
    NEXT_PUBLIC_UMAMI_WEBSITE_ID: z.string().uuid().optional(),
  },
  runtimeEnv: {
    NODE_ENV: process.env.NODE_ENV,
    NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    SPOTIFY_CLIENT_ID: process.env.SPOTIFY_CLIENT_ID,
    SPOTIFY_CLIENT_SECRET: process.env.SPOTIFY_CLIENT_SECRET,
    SPOTIFY_USER_ID: process.env.SPOTIFY_USER_ID,
    SPOTIFY_REDIRECT_URI: process.env.SPOTIFY_REDIRECT_URI,
    GITHUB_TOKEN: process.env.GITHUB_TOKEN,
    NEXT_PUBLIC_LOGO_DEV_TOKEN: process.env.NEXT_PUBLIC_LOGO_DEV_TOKEN,
    NEXT_PUBLIC_UMAMI_URL: process.env.NEXT_PUBLIC_UMAMI_URL,
    NEXT_PUBLIC_UMAMI_WEBSITE_ID: process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
    AI_MODEL: process.env.AI_MODEL,
    AI_FALLBACK_MODEL: process.env.AI_FALLBACK_MODEL,
    GROQ_API_KEY: process.env.GROQ_API_KEY,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RXRESUME_API_KEY: process.env.RXRESUME_API_KEY,
    SITE_NOINDEX: process.env.SITE_NOINDEX,
  },
})
