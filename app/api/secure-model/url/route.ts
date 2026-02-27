import { NextResponse } from "next/server"

import { createModelToken } from "@/lib/secure-model-token"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for")
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown"
  }

  const realIp = headers.get("x-real-ip")
  if (realIp) return realIp.trim()

  return "unknown"
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const model = (searchParams.get("model") || "chair").toLowerCase()

  if (model !== "chair") {
    return NextResponse.json({ error: "Unsupported model request" }, { status: 400 })
  }

  const userAgent = request.headers.get("user-agent") || "unknown"
  const ipAddress = getClientIp(request.headers)
  const token = createModelToken({
    model,
    userAgent,
    ipAddress,
    ttlSeconds: 120,
  })

  return NextResponse.json(
    {
      url: `/api/secure-model/${model}?token=${encodeURIComponent(token)}`,
      expiresInSeconds: 120,
    },
    {
      headers: {
        "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
        Pragma: "no-cache",
        Expires: "0",
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  )
}
