import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import {
  formatDatabaseError,
  readOptionalString,
  readRequiredString,
  slugifyIdentifier,
} from "@/lib/admin-utils"
import { getRequestUser, logAuditEvent } from "@/lib/audit-log"
import { ensureDatabaseSchema, ensureSoftDeleteColumns } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorizedResponse = await requireRouteAuth(req, "editor")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  const resolvedParams = await params
  const { id } = resolvedParams

  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

    const payload = await req.json()
    const name = readRequiredString(payload.name, "Brand name")
    const requestedSlug = readOptionalString(payload.slug)
    const slug = requestedSlug ? slugifyIdentifier(requestedSlug) : slugifyIdentifier(name)
    const imageUrl = readOptionalString(payload.image_url)

    const { rows } = await sql`
      UPDATE brands 
      SET name=${name}, slug=${slug}, image_url=${imageUrl}
      WHERE id=${id} AND deleted_at IS NULL
      RETURNING *;
    `

    if (!rows[0]) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 })
    }

    const user = await getRequestUser(req)
    await logAuditEvent({
      ...user,
      action: "UPDATE",
      entityType: "brand",
      entityId: id,
      entityName: name,
    })
    return NextResponse.json(rows[0])
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to update brand")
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
    await ensureSoftDeleteColumns()

    const { rowCount } = await sql`
      UPDATE brands
      SET deleted_at = CURRENT_TIMESTAMP
      WHERE id = ${id} AND deleted_at IS NULL
    `

    if (rowCount === 0) {
      return NextResponse.json({ error: "Brand not found" }, { status: 404 })
    }

    const user = await getRequestUser(req)
    await logAuditEvent({
      ...user,
      action: "DELETE",
      entityType: "brand",
      entityId: id,
    })
    return NextResponse.json({ message: "Moved to trash successfully" })
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to delete brand")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
