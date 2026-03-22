import { sql } from "@vercel/postgres"
import { NextResponse } from "next/server"

import { ensureDatabaseSchema, ensureSoftDeleteColumns } from "@/lib/db-schema"

export async function GET() {
  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

    const [{ rows: brands }, { rows: models }, { rows: years }] = await Promise.all([
      sql`SELECT * FROM brands WHERE deleted_at IS NULL ORDER BY name ASC`,
      sql`
        SELECT models.*, brands.name AS brand_name
        FROM models
        LEFT JOIN brands ON models.brand_id = brands.id
        WHERE models.deleted_at IS NULL AND brands.deleted_at IS NULL
        ORDER BY brands.name ASC, models.name ASC
      `,
      sql`SELECT * FROM years WHERE deleted_at IS NULL ORDER BY year DESC`,
    ])

    return NextResponse.json({
      brands,
      models,
      years,
    })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
