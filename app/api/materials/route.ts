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
import {
  ensureDatabaseSchema,
  ensureSoftDeleteColumns,
  withSoftDeleteColumnsRetry,
} from "@/lib/db-schema"
import { normalizeAllowedParts, normalizeMaterialCatalogItem } from "@/lib/material-catalog"
import { requireRouteAuth } from "@/lib/route-auth"

export async function GET(request: NextRequest) {
  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

    const { searchParams } = new URL(request.url)
    const includeAll = searchParams.get("includeAll") === "1"

    if (includeAll) {
      const unauthorizedResponse = await requireRouteAuth(request, "viewer")
      if (unauthorizedResponse) {
        return unauthorizedResponse
      }
    }

    const { rows } = await withSoftDeleteColumnsRetry(async () => {
      if (includeAll) {
        return await sql`
          SELECT *
          FROM material_catalog
          WHERE deleted_at IS NULL
          ORDER BY category ASC, design_name ASC, sort_order ASC, option_code ASC
        `
      }

      return await sql`
        SELECT *
        FROM material_catalog
        WHERE deleted_at IS NULL AND is_active = TRUE
        ORDER BY category ASC, design_name ASC, sort_order ASC, option_code ASC
      `
    })

    return NextResponse.json({ items: rows })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(request, "editor")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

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

    if (!payload.material_key) {
      return NextResponse.json({ error: "Material key is required" }, { status: 400 })
    }

    const allowedParts = normalizeAllowedParts(payload.allowed_parts, payload.category)

    const { rows } = await query(
      `
        INSERT INTO material_catalog (
          material_key,
          legacy_id,
          category,
          design_id,
          design_name,
          option_name,
          option_code,
          texture_value,
          price,
          sort_order,
          is_active,
          allowed_parts,
          updated_at,
          deleted_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, CURRENT_TIMESTAMP, NULL)
        ON CONFLICT (material_key) DO UPDATE
        SET
          legacy_id = EXCLUDED.legacy_id,
          category = EXCLUDED.category,
          design_id = EXCLUDED.design_id,
          design_name = EXCLUDED.design_name,
          option_name = EXCLUDED.option_name,
          option_code = EXCLUDED.option_code,
          texture_value = EXCLUDED.texture_value,
          price = EXCLUDED.price,
          sort_order = EXCLUDED.sort_order,
          is_active = EXCLUDED.is_active,
          allowed_parts = EXCLUDED.allowed_parts,
          updated_at = CURRENT_TIMESTAMP,
          deleted_at = NULL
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
      ]
    )

    const user = await getRequestUser(request)
    await logAuditEvent({
      ...user,
      action: "CREATE",
      entityType: "material",
      entityId: rows[0]?.id,
      entityName: payload.option_name,
    })
    return NextResponse.json(rows[0])
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to create material")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
