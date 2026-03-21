import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import { hasNextAuthSecret, hasNextAuthUrl } from "@/lib/auth-secret"
import { ensureDatabaseSchema } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

export async function GET(request: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(request, "admin")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()

    const { rows } = await sql`SELECT * FROM settings`

    // Check environment variables status
    const envStatus = {
      POSTGRES_URL: !!process.env.POSTGRES_URL,
      GEMINI_API_KEY: !!process.env.GEMINI_API_KEY,
      NEXTAUTH_SECRET: hasNextAuthSecret(),
      NEXTAUTH_URL: hasNextAuthUrl(),
    }

    return NextResponse.json({
      dbSettings: rows,
      envStatus: envStatus,
    })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(req, "admin")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()

    const { key, value } = await req.json()

    if (!key) {
      return NextResponse.json({ error: "Key is required" }, { status: 400 })
    }

    await sql`
      INSERT INTO settings (key, value, updated_at)
      VALUES (${key}, ${value}, CURRENT_TIMESTAMP)
      ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP;
    `

    return NextResponse.json({ message: "Setting saved successfully" })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
