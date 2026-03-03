import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto"

interface CreateModelTokenInput {
  model: string
  userAgent: string
  ipAddress: string
  ttlSeconds?: number
}

interface VerifyModelTokenInput {
  token: string
  model: string
  userAgent: string
  ipAddress: string
}

interface ModelTokenPayload {
  model: string
  exp: number
  ua: string
  ip: string
  nonce: string
}

const DEFAULT_TTL_SECONDS = 120

function base64UrlEncode(value: string | Uint8Array): string {
  const bytes = typeof value === "string" ? Buffer.from(value, "utf8") : Buffer.from(value)
  return bytes.toString("base64").replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "")
}

function base64UrlDecode(value: string): Buffer {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/")
  const withPadding = normalized + "=".repeat((4 - (normalized.length % 4)) % 4)
  return Buffer.from(withPadding, "base64")
}

function hashFingerprint(value: string): string {
  return createHash("sha256").update(value).digest("hex")
}

function getModelTokenSecret(): string {
  const secret =
    process.env.MODEL_TOKEN_SECRET || process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || ""

  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error(
        "MODEL_TOKEN_SECRET (or NEXTAUTH_SECRET/AUTH_SECRET) must be set in production."
      )
    }

    return "dev-insecure-model-secret-change-me"
  }

  return secret
}

function signPayload(payload: string): string {
  return createHmac("sha256", getModelTokenSecret()).update(payload).digest("hex")
}

export function createModelToken({
  model,
  userAgent,
  ipAddress,
  ttlSeconds = DEFAULT_TTL_SECONDS,
}: CreateModelTokenInput): string {
  const nowSeconds = Math.floor(Date.now() / 1000)

  const payload: ModelTokenPayload = {
    model: model.toLowerCase(),
    exp: nowSeconds + Math.max(15, ttlSeconds),
    ua: hashFingerprint(userAgent || "unknown"),
    ip: hashFingerprint(ipAddress || "unknown"),
    nonce: randomBytes(12).toString("hex"),
  }

  const encodedPayload = base64UrlEncode(JSON.stringify(payload))
  const signature = signPayload(encodedPayload)
  return `${encodedPayload}.${signature}`
}

export function verifyModelToken({
  token,
  model,
  userAgent,
  ipAddress,
}: VerifyModelTokenInput): boolean {
  const [encodedPayload, signature] = token.split(".")
  if (!encodedPayload || !signature) return false

  const expectedSignature = signPayload(encodedPayload)
  const encoder = new TextEncoder()
  const signatureBuffer = encoder.encode(signature)
  const expectedBuffer = encoder.encode(expectedSignature)

  if (
    signatureBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(signatureBuffer, expectedBuffer)
  ) {
    return false
  }

  let payload: ModelTokenPayload
  try {
    payload = JSON.parse(base64UrlDecode(encodedPayload).toString("utf8"))
  } catch {
    return false
  }

  const nowSeconds = Math.floor(Date.now() / 1000)
  if (payload.exp < nowSeconds) return false

  if (payload.model !== model.toLowerCase()) return false

  const uaHash = hashFingerprint(userAgent || "unknown")
  const ipHash = hashFingerprint(ipAddress || "unknown")

  if (payload.ua !== uaHash || payload.ip !== ipHash) return false

  return true
}
