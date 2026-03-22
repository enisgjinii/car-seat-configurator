import { createHash, randomBytes } from "node:crypto"

import { DEFAULT_SUPPORT_EMAIL } from "@/lib/support-contact"

const PASSWORD_RESET_TOKEN_BYTES = 32
const PASSWORD_RESET_TOKEN_TTL_MS = 1000 * 60 * 60

export function createPasswordResetToken() {
  const token = randomBytes(PASSWORD_RESET_TOKEN_BYTES).toString("hex")

  return {
    token,
    tokenHash: hashPasswordResetToken(token),
    expiresAt: new Date(Date.now() + PASSWORD_RESET_TOKEN_TTL_MS),
  }
}

export function hashPasswordResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex")
}

export function getPasswordResetBaseUrl(request: Request) {
  const configuredUrl = process.env.NEXTAUTH_URL?.trim()
  if (configuredUrl) {
    return configuredUrl.endsWith("/") ? configuredUrl.slice(0, -1) : configuredUrl
  }

  const forwardedProto = request.headers.get("x-forwarded-proto")
  const forwardedHost = request.headers.get("x-forwarded-host")
  const host = forwardedHost || request.headers.get("host")

  if (host) {
    const protocol = forwardedProto || (host.includes("localhost") ? "http" : "https")
    return `${protocol}://${host}`
  }

  return "http://localhost:3000"
}

export function getForgotPasswordSuccessMessage() {
  return "If that account exists, password reset instructions are ready."
}

export function getPasswordResetSupportEmail() {
  return process.env.PASSWORD_RESET_SUPPORT_EMAIL?.trim() || DEFAULT_SUPPORT_EMAIL
}

export function shouldExposeDevelopmentResetLink() {
  return process.env.NODE_ENV !== "production"
}
