import { NextResponse } from "next/server"

import { ensureDatabaseSchema } from "@/lib/db-schema"

export async function GET() {
  try {
    await ensureDatabaseSchema()

    return NextResponse.json({ message: "Database initialized successfully" })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
