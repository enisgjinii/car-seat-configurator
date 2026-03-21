const DEV_FALLBACK_NEXTAUTH_SECRET = "myseat-local-dev-secret"
const DEV_FALLBACK_NEXTAUTH_URL = "http://localhost:3000"

export function ensureNextAuthDevEnv() {
  if (process.env.NODE_ENV !== "production" && !process.env.NEXTAUTH_URL) {
    process.env.NEXTAUTH_URL = DEV_FALLBACK_NEXTAUTH_URL
  }
}

export function getNextAuthSecret() {
  if (process.env.NEXTAUTH_SECRET) {
    return process.env.NEXTAUTH_SECRET
  }

  if (process.env.NODE_ENV !== "production") {
    return DEV_FALLBACK_NEXTAUTH_SECRET
  }

  throw new Error("NEXTAUTH_SECRET must be set in production.")
}

export function getNextAuthConfigSecret() {
  if (process.env.NEXTAUTH_SECRET) {
    return process.env.NEXTAUTH_SECRET
  }

  if (process.env.NODE_ENV !== "production") {
    return DEV_FALLBACK_NEXTAUTH_SECRET
  }
}

export function hasNextAuthSecret() {
  return Boolean(process.env.NEXTAUTH_SECRET || process.env.NODE_ENV !== "production")
}

export function hasNextAuthUrl() {
  return Boolean(process.env.NEXTAUTH_URL || process.env.NODE_ENV !== "production")
}
