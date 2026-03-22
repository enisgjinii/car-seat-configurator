import { NextRequest, NextResponse } from "next/server"

import { formatDatabaseError } from "@/lib/admin-utils"
import { query } from "@/lib/db"
import { ensureDatabaseSchema, ensureSoftDeleteColumns } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

type TrashEntity = "brands" | "models" | "years" | "materials"

const TRASH_ENTITY_DETAILS: Record<
  TrashEntity,
  {
    label: string
    selectSql: string
    restoreSql: string
  }
> = {
  brands: {
    label: "Brands",
    selectSql: `
      SELECT
        'brands' AS entity,
        id,
        name AS title,
        slug AS subtitle,
        deleted_at
      FROM brands
      WHERE deleted_at IS NOT NULL
      ORDER BY deleted_at DESC
    `,
    restoreSql: `
      UPDATE brands
      SET deleted_at = NULL
      WHERE id = $1 AND deleted_at IS NOT NULL
      RETURNING id
    `,
  },
  models: {
    label: "Models",
    selectSql: `
      SELECT
        'models' AS entity,
        models.id,
        models.name AS title,
        CONCAT(COALESCE(brands.name || ' • ', ''), models.slug) AS subtitle,
        models.deleted_at
      FROM models
      LEFT JOIN brands ON models.brand_id = brands.id
      WHERE models.deleted_at IS NOT NULL
      ORDER BY models.deleted_at DESC
    `,
    restoreSql: `
      UPDATE models
      SET deleted_at = NULL
      WHERE id = $1 AND deleted_at IS NOT NULL
      RETURNING id
    `,
  },
  years: {
    label: "Years",
    selectSql: `
      SELECT
        'years' AS entity,
        id,
        year::text AS title,
        'Year option' AS subtitle,
        deleted_at
      FROM years
      WHERE deleted_at IS NOT NULL
      ORDER BY deleted_at DESC
    `,
    restoreSql: `
      UPDATE years
      SET deleted_at = NULL
      WHERE id = $1 AND deleted_at IS NOT NULL
      RETURNING id
    `,
  },
  materials: {
    label: "Materials",
    selectSql: `
      SELECT
        'materials' AS entity,
        id,
        option_name AS title,
        CONCAT(design_name, ' • ', category) AS subtitle,
        deleted_at
      FROM material_catalog
      WHERE deleted_at IS NOT NULL
      ORDER BY deleted_at DESC
    `,
    restoreSql: `
      UPDATE material_catalog
      SET deleted_at = NULL
      WHERE id = $1 AND deleted_at IS NOT NULL
      RETURNING id
    `,
  },
}

export async function GET(request: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(request, "editor")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

    const results = await Promise.all(
      (
        Object.entries(TRASH_ENTITY_DETAILS) as Array<
          [TrashEntity, (typeof TRASH_ENTITY_DETAILS)[TrashEntity]]
        >
      ).map(async ([entity, config]) => {
        const { rows } = await query(config.selectSql)
        return {
          entity,
          label: config.label,
          items: rows,
        }
      })
    )

    return NextResponse.json({ sections: results })
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to load trash")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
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

    const payload = (await request.json()) as { entity?: TrashEntity; id?: string }
    const entity = payload.entity
    const id = typeof payload.id === "string" ? payload.id.trim() : ""

    if (!entity || !(entity in TRASH_ENTITY_DETAILS) || !id) {
      return NextResponse.json({ error: "A valid trash item is required." }, { status: 400 })
    }

    const config = TRASH_ENTITY_DETAILS[entity]
    const { rows } = await query(config.restoreSql, [id])

    if (!rows[0]) {
      return NextResponse.json({ error: "Trash item not found." }, { status: 404 })
    }

    return NextResponse.json({ message: `${config.label.slice(0, -1)} restored successfully.` })
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to restore trash item")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
