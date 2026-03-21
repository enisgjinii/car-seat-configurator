import { sql } from "@vercel/postgres"
import { NextResponse } from "next/server"

import { ensureDatabaseSchema } from "@/lib/db-schema"

export async function GET() {
  try {
    await ensureDatabaseSchema()

    const [{ rows: brands }, { rows: models }, { rows: years }] = await Promise.all([
      sql`SELECT * FROM brands ORDER BY name ASC`,
      sql`
        SELECT models.*, brands.name AS brand_name
        FROM models
        LEFT JOIN brands ON models.brand_id = brands.id
        ORDER BY brands.name ASC, models.name ASC
      `,
      sql`SELECT * FROM years ORDER BY year DESC`,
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
