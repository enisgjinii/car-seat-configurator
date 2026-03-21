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

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorizedResponse = await requireRouteAuth(req, "editor")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  const resolvedParams = await params
  const { id } = resolvedParams

  try {
    await ensureDatabaseSchema()

    const payload = await req.json()
    const brandId = readRequiredString(payload.brand_id, "Brand")
    const name = readRequiredString(payload.name, "Model name")
    const requestedSlug = readOptionalString(payload.slug)
    const slug = requestedSlug ? slugifyIdentifier(requestedSlug) : slugifyIdentifier(name)
    const normalizedSeatCapacity = normalizeSeatCapacity(payload.seat_capacity ?? 5)

    const { rows } = await sql`
      UPDATE models 
      SET brand_id=${brandId}, name=${name}, slug=${slug}, seat_capacity=${normalizedSeatCapacity}
      WHERE id=${id}
      RETURNING *;
    `

    if (!rows[0]) {
      return NextResponse.json({ error: "Model not found" }, { status: 404 })
    }

    return NextResponse.json(rows[0])
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to update model")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorizedResponse = await requireRouteAuth(req, "editor")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  const resolvedParams = await params
  const { id } = resolvedParams

  try {
    await ensureDatabaseSchema()

    const { rowCount } = await sql`DELETE FROM models WHERE id=${id}`

    if (rowCount === 0) {
      return NextResponse.json({ error: "Model not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Deleted successfully" })
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to delete model")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
