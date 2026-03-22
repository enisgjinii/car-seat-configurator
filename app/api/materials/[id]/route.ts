import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import {
  formatDatabaseError,
  readNonNegativeNumber,
  readRequiredString,
  slugifyIdentifier,
} from "@/lib/admin-utils"
import { getRequestUser, logAuditEvent } from "@/lib/audit-log"
import { query } from "@/lib/db"
import { ensureDatabaseSchema } from "@/lib/db-schema"
import { normalizeAllowedParts, normalizeMaterialCatalogItem } from "@/lib/material-catalog"
import { requireRouteAuth } from "@/lib/route-auth"

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorizedResponse = await requireRouteAuth(request, "editor")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()

    const { id } = await params
    const payload = normalizeMaterialCatalogItem(await request.json())
    payload.design_id = slugifyIdentifier(readRequiredString(payload.design_id, "Design ID"))
    payload.design_name = readRequiredString(payload.design_name, "Design name")
    payload.option_name = readRequiredString(payload.option_name, "Material name")
    payload.option_code = readRequiredString(payload.option_code, "Material code")
    payload.texture_value = readRequiredString(payload.texture_value, "Texture or color value")
    payload.material_key =
      slugifyIdentifier(payload.material_key) ||
      `${payload.design_id}-${slugifyIdentifier(payload.legacy_id || payload.option_code)}`
    payload.legacy_id =
      slugifyIdentifier(payload.legacy_id) || slugifyIdentifier(payload.option_code)
    payload.price = readNonNegativeNumber(payload.price, "Price")
    payload.sort_order = Number.isFinite(payload.sort_order) ? payload.sort_order : 0
    const allowedParts = normalizeAllowedParts(payload.allowed_parts, payload.category)

    const { rows } = await query(
      `
        UPDATE material_catalog
        SET
          material_key = $1,
          legacy_id = $2,
          category = $3,
          design_id = $4,
          design_name = $5,
          option_name = $6,
          option_code = $7,
          texture_value = $8,
          price = $9,
          sort_order = $10,
          is_active = $11,
          allowed_parts = $12,
          updated_at = CURRENT_TIMESTAMP
        WHERE id = $13 AND deleted_at IS NULL
        RETURNING *
      `,
      [
        payload.material_key,
        payload.legacy_id || payload.material_key,
        payload.category,
        payload.design_id,
        payload.design_name,
        payload.option_name,
        payload.option_code,
        payload.texture_value,
        payload.price,
        payload.sort_order,
        payload.is_active,
        allowedParts,
        id,
      ]
    )

    if (!rows[0]) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 })
    }

    const user = await getRequestUser(request)
    await logAuditEvent({
      ...user,
      action: "UPDATE",
      entityType: "material",
      entityId: id,
      entityName: payload.option_name,
    })
    return NextResponse.json(rows[0])
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to update material")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const unauthorizedResponse = await requireRouteAuth(request, "editor")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    const { id } = await params

    const { rowCount } = await sql`
      UPDATE material_catalog
      SET deleted_at = CURRENT_TIMESTAMP
      WHERE id = ${id} AND deleted_at IS NULL
    `

    if (rowCount === 0) {
      return NextResponse.json({ error: "Material not found" }, { status: 404 })
    }

    const user = await getRequestUser(request)
    await logAuditEvent({
      ...user,
      action: "DELETE",
      entityType: "material",
      entityId: id,
    })
    return NextResponse.json({ message: "Moved to trash successfully" })
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to delete material")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
