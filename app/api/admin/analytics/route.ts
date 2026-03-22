import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import { ensureDatabaseSchema, ensureSoftDeleteColumns } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

export async function GET(request: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(request, "viewer")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

    const { rows } = await sql`
      WITH
      models_per_brand AS (
        SELECT
          b.name AS brand,
          COUNT(m.id)::int AS model_count,
          AVG(m.seat_capacity)::numeric(5,1) AS avg_seats
        FROM brands b
        LEFT JOIN models m ON m.brand_id = b.id AND m.deleted_at IS NULL
        WHERE b.deleted_at IS NULL
        GROUP BY b.id, b.name
        ORDER BY model_count DESC
        LIMIT 15
      ),
      seat_capacity_dist AS (
        SELECT
          m.seat_capacity AS capacity,
          COUNT(*)::int AS count
        FROM models m
        JOIN brands b ON m.brand_id = b.id
        WHERE m.deleted_at IS NULL AND b.deleted_at IS NULL
        GROUP BY m.seat_capacity
        ORDER BY m.seat_capacity ASC
      ),
      price_bands AS (
        SELECT
          CASE
            WHEN price = 0 THEN 'Free'
            WHEN price < 50 THEN '$1–$49'
            WHEN price < 100 THEN '$50–$99'
            WHEN price < 200 THEN '$100–$199'
            WHEN price < 500 THEN '$200–$499'
            ELSE '$500+'
          END AS band,
          CASE
            WHEN price = 0 THEN 0
            WHEN price < 50 THEN 1
            WHEN price < 100 THEN 2
            WHEN price < 200 THEN 3
            WHEN price < 500 THEN 4
            ELSE 5
          END AS band_order,
          COUNT(*)::int AS count,
          AVG(price)::numeric(10,2) AS avg_price
        FROM material_catalog
        WHERE deleted_at IS NULL
        GROUP BY band, band_order
        ORDER BY band_order
      ),
      top_designs AS (
        SELECT
          design_name,
          COUNT(*)::int AS variant_count,
          MIN(price)::numeric(10,2) AS min_price,
          MAX(price)::numeric(10,2) AS max_price,
          SUM(CASE WHEN is_active THEN 1 ELSE 0 END)::int AS active_count
        FROM material_catalog
        WHERE deleted_at IS NULL
        GROUP BY design_name
        ORDER BY variant_count DESC
        LIMIT 12
      ),
      category_price AS (
        SELECT
          category,
          COUNT(*)::int AS count,
          AVG(price)::numeric(10,2) AS avg_price,
          MIN(price)::numeric(10,2) AS min_price,
          MAX(price)::numeric(10,2) AS max_price,
          SUM(CASE WHEN is_active THEN 1 ELSE 0 END)::int AS active_count
        FROM material_catalog
        WHERE deleted_at IS NULL
        GROUP BY category
        ORDER BY count DESC
      ),
      material_summary AS (
        SELECT
          COUNT(*)::int AS total,
          COUNT(CASE WHEN is_active THEN 1 END)::int AS active,
          COUNT(CASE WHEN NOT is_active THEN 1 END)::int AS hidden,
          AVG(price)::numeric(10,2) AS avg_price,
          MIN(price)::numeric(10,2) AS min_price,
          MAX(price)::numeric(10,2) AS max_price,
          SUM(price)::numeric(10,2) AS total_catalog_value
        FROM material_catalog
        WHERE deleted_at IS NULL
      )
      SELECT
        (SELECT json_agg(row_to_json(t)) FROM models_per_brand t) AS models_per_brand,
        (SELECT json_agg(row_to_json(t)) FROM seat_capacity_dist t) AS seat_capacity_dist,
        (SELECT json_agg(row_to_json(t)) FROM price_bands t) AS price_bands,
        (SELECT json_agg(row_to_json(t)) FROM top_designs t) AS top_designs,
        (SELECT json_agg(row_to_json(t)) FROM category_price t) AS category_price,
        (SELECT row_to_json(t) FROM material_summary t) AS material_summary
    `

    const row = rows[0]

    return NextResponse.json({
      modelsPerBrand: row?.models_per_brand ?? [],
      seatCapacityDist: row?.seat_capacity_dist ?? [],
      priceBands: row?.price_bands ?? [],
      topDesigns: row?.top_designs ?? [],
      categoryPrice: row?.category_price ?? [],
      materialSummary: row?.material_summary ?? {
        total: 0,
        active: 0,
        hidden: 0,
        avg_price: 0,
        min_price: 0,
        max_price: 0,
        total_catalog_value: 0,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
