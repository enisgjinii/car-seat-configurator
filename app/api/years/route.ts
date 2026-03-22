import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import { formatDatabaseError, readIntegerInRange } from "@/lib/admin-utils"
import { ensureDatabaseSchema, ensureSoftDeleteColumns } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

export async function GET(req: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(req, "viewer")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

    const { rows } = await sql`
      SELECT *
      FROM years
      WHERE deleted_at IS NULL
      ORDER BY year DESC
    `
    return NextResponse.json(rows)
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(req, "editor")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

    const payload = await req.json()
    const year = readIntegerInRange(payload.year, "Year", {
      min: 1950,
      max: new Date().getFullYear() + 2,
    })

    const { rows } = await sql`
      INSERT INTO years (year, deleted_at)
      VALUES (${year}, NULL)
      ON CONFLICT (year) DO UPDATE
      SET deleted_at = NULL
      RETURNING *;
    `
    return NextResponse.json(rows[0])
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to create year")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
