import { readFile } from "node:fs/promises"
import path from "node:path"

import { NextResponse } from "next/server"

import { verifyModelToken } from "@/lib/secure-model-token"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const modelFileMap: Record<string, string> = {
  chair: "Chair-original.glb",
}

function getClientIp(headers: Headers): string {
  const forwardedFor = headers.get("x-forwarded-for")
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown"
  }

  const realIp = headers.get("x-real-ip")
  if (realIp) return realIp.trim()

  return "unknown"
}

function unauthorizedResponse(): NextResponse {
  return NextResponse.json(
    { error: "Unauthorized model access" },
    {
      status: 401,
      headers: {
        "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
        "X-Robots-Tag": "noindex, nofollow",
      },
    }
  )
}

export async function GET(request: Request, { params }: { params: Promise<{ model: string }> }) {
  const { model: rawModel } = await params
  const model = rawModel.toLowerCase()
  const fileName = modelFileMap[model]

  if (!fileName) {
    return NextResponse.json({ error: "Model not found" }, { status: 404 })
  }

  const token = new URL(request.url).searchParams.get("token")
  if (!token) {
    return unauthorizedResponse()
  }

  const userAgent = request.headers.get("user-agent") || "unknown"
  const ipAddress = getClientIp(request.headers)
  const isTokenValid = verifyModelToken({
    token,
    model,
    userAgent,
    ipAddress,
  })

  if (!isTokenValid) {
    return unauthorizedResponse()
  }

  const filePath = path.join(process.cwd(), "private", "models", fileName)

  let modelBuffer: Buffer
  try {
    // eslint-disable-next-line security/detect-non-literal-fs-filename -- fileName is selected from a fixed server-side whitelist
    modelBuffer = await readFile(filePath)
  } catch {
    return NextResponse.json({ error: "Model file unavailable" }, { status: 404 })
  }

  // Convert Buffer to a plain Uint8Array to satisfy BodyInit typing across TS/DOM libs.
  const responseBytes = new Uint8Array(modelBuffer.byteLength)
  responseBytes.set(modelBuffer)

  return new Response(responseBytes, {
    status: 200,
    headers: {
      "Content-Type": "model/gltf-binary",
      "Content-Length": String(modelBuffer.byteLength),
      "Content-Disposition": `inline; filename="${fileName}"`,
      "Accept-Ranges": "none",
      "Cache-Control": "private, no-store, no-cache, must-revalidate, max-age=0",
      Pragma: "no-cache",
      Expires: "0",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, nofollow",
    },
  })
}
