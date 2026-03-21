import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import {
  formatDatabaseError,
  readOptionalString,
  readRequiredString,
  slugifyIdentifier,
} from "@/lib/admin-utils"
import { ensureDatabaseSchema } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"
import { normalizeSeatCapacity } from "@/lib/seat-selection"

export async function GET(req: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(req, "viewer")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()

    const { rows } = await sql`
      SELECT models.*, brands.name as brand_name 
      FROM models 
      LEFT JOIN brands ON models.brand_id = brands.id 
      ORDER BY brands.name ASC, models.name ASC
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

    const payload = await req.json()
    const brandId = readRequiredString(payload.brand_id, "Brand")
    const name = readRequiredString(payload.name, "Model name")
    const requestedSlug = readOptionalString(payload.slug)
    const slug = requestedSlug ? slugifyIdentifier(requestedSlug) : slugifyIdentifier(name)
    const normalizedSeatCapacity = normalizeSeatCapacity(payload.seat_capacity ?? 5)

    if (!slug) {
      return NextResponse.json({ error: "Model slug is required" }, { status: 400 })
    }

    const { rows } = await sql`
      INSERT INTO models (brand_id, name, slug, seat_capacity)
      VALUES (${brandId}, ${name}, ${slug}, ${normalizedSeatCapacity})
      RETURNING *;
    `
    return NextResponse.json(rows[0])
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to create model")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
