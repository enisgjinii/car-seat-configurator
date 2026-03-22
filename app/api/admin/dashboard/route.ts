import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import { hasNextAuthSecret, hasNextAuthUrl } from "@/lib/auth-secret"
import {
  ensureDatabaseSchema,
  ensureSoftDeleteColumns,
  withSoftDeleteColumnsRetry,
} from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

export async function GET(request: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(request, "viewer")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

    const { rows } = await withSoftDeleteColumnsRetry(async () => {
      // eslint-disable-next-line unicorn/template-indent
      return await sql`
        WITH counts AS (
        SELECT
          (SELECT COUNT(*)::int FROM brands WHERE deleted_at IS NULL) AS brands,
          (
            SELECT COUNT(*)::int
            FROM models
            INNER JOIN brands ON models.brand_id = brands.id
            WHERE models.deleted_at IS NULL AND brands.deleted_at IS NULL
          ) AS models,
          (SELECT COUNT(*)::int FROM years WHERE deleted_at IS NULL) AS years,
          (SELECT COUNT(*)::int FROM settings) AS settings,
          (SELECT COUNT(*)::int FROM material_catalog WHERE deleted_at IS NULL) AS materials
      ),
      material_categories AS (
        SELECT COALESCE(
          json_agg(
            json_build_object(
              'label',
              CASE WHEN category = 'thread' THEN 'Thread' ELSE 'Seat' END,
              'value',
              count
            )
            ORDER BY sort_key
          ),
          '[]'::json
        ) AS items
        FROM (
          SELECT
            category,
            COUNT(*)::int AS count,
            CASE WHEN category = 'thread' THEN 2 ELSE 1 END AS sort_key
          FROM material_catalog
          WHERE deleted_at IS NULL
          GROUP BY category
        ) AS item
      ),
      material_visibility AS (
        SELECT COALESCE(
          json_agg(
            json_build_object(
              'label',
              CASE WHEN is_active THEN 'Active' ELSE 'Hidden' END,
              'value',
              count
            )
            ORDER BY sort_key
          ),
          '[]'::json
        ) AS items
        FROM (
          SELECT
            is_active,
            COUNT(*)::int AS count,
            CASE WHEN is_active THEN 1 ELSE 2 END AS sort_key
          FROM material_catalog
          WHERE deleted_at IS NULL
          GROUP BY is_active
        ) AS item
      ),
      months AS (
        SELECT generate_series(
          date_trunc('month', CURRENT_DATE) - INTERVAL '5 months',
          date_trunc('month', CURRENT_DATE),
          INTERVAL '1 month'
        )::date AS month_start
      ),
      brands_by_month AS (
        SELECT date_trunc('month', created_at)::date AS month_start, COUNT(*)::int AS count
        FROM brands
        WHERE deleted_at IS NULL
        GROUP BY 1
      ),
      models_by_month AS (
        SELECT date_trunc('month', models.created_at)::date AS month_start, COUNT(*)::int AS count
        FROM models
        INNER JOIN brands ON models.brand_id = brands.id
        WHERE models.deleted_at IS NULL AND brands.deleted_at IS NULL
        GROUP BY 1
      ),
      years_by_month AS (
        SELECT date_trunc('month', created_at)::date AS month_start, COUNT(*)::int AS count
        FROM years
        WHERE deleted_at IS NULL
        GROUP BY 1
      ),
      materials_by_month AS (
        SELECT date_trunc('month', created_at)::date AS month_start, COUNT(*)::int AS count
        FROM material_catalog
        WHERE deleted_at IS NULL
        GROUP BY 1
      ),
      monthly_growth AS (
        SELECT COALESCE(
          json_agg(
            json_build_object(
              'label',
              to_char(months.month_start, 'Mon YY'),
              'brands',
              COALESCE(brands_by_month.count, 0),
              'models',
              COALESCE(models_by_month.count, 0),
              'years',
              COALESCE(years_by_month.count, 0),
              'materials',
              COALESCE(materials_by_month.count, 0)
            )
            ORDER BY months.month_start
          ),
          '[]'::json
        ) AS items
        FROM months
        LEFT JOIN brands_by_month ON brands_by_month.month_start = months.month_start
        LEFT JOIN models_by_month ON models_by_month.month_start = months.month_start
        LEFT JOIN years_by_month ON years_by_month.month_start = months.month_start
        LEFT JOIN materials_by_month ON materials_by_month.month_start = months.month_start
      ),
      recent_brands AS (
        SELECT COALESCE(json_agg(item), '[]'::json) AS items
        FROM (
          SELECT *
          FROM brands
          WHERE deleted_at IS NULL
          ORDER BY created_at DESC
          LIMIT 5
        ) AS item
      ),
      recent_models AS (
        SELECT COALESCE(json_agg(item), '[]'::json) AS items
        FROM (
          SELECT models.*, brands.name AS brand_name
          FROM models
          LEFT JOIN brands ON models.brand_id = brands.id
          WHERE models.deleted_at IS NULL AND brands.deleted_at IS NULL
          ORDER BY models.created_at DESC
          LIMIT 5
        ) AS item
      ),
      recent_years AS (
        SELECT COALESCE(json_agg(item), '[]'::json) AS items
        FROM (
          SELECT *
          FROM years
          WHERE deleted_at IS NULL
          ORDER BY created_at DESC
          LIMIT 5
        ) AS item
      ),
      recent_materials AS (
        SELECT COALESCE(json_agg(item), '[]'::json) AS items
        FROM (
          SELECT *
          FROM material_catalog
          WHERE deleted_at IS NULL
          ORDER BY updated_at DESC, created_at DESC
          LIMIT 5
        ) AS item
      )
      SELECT
        counts.brands,
        counts.models,
        counts.years,
        counts.settings,
        counts.materials,
        material_categories.items AS material_categories,
        material_visibility.items AS material_visibility,
        monthly_growth.items AS monthly_growth,
        recent_brands.items AS recent_brands,
        recent_models.items AS recent_models,
        recent_years.items AS recent_years,
        recent_materials.items AS recent_materials
      FROM
        counts,
        material_categories,
        material_visibility,
        monthly_growth,
        recent_brands,
        recent_models,
        recent_years,
        recent_materials
      `
    })

    const row = rows[0]

    return NextResponse.json({
      counts: {
        brands: row?.brands ?? 0,
        models: row?.models ?? 0,
        years: row?.years ?? 0,
        settings: row?.settings ?? 0,
        materials: row?.materials ?? 0,
      },
      materialCategories: row?.material_categories ?? [],
      materialVisibility: row?.material_visibility ?? [],
      monthlyGrowth: row?.monthly_growth ?? [],
      envStatus: {
        POSTGRES_URL: !!process.env.POSTGRES_URL,
        GEMINI_API_KEY: !!process.env.GEMINI_API_KEY,
        NEXTAUTH_SECRET: hasNextAuthSecret(),
        NEXTAUTH_URL: hasNextAuthUrl(),
      },
      recentBrands: row?.recent_brands ?? [],
      recentModels: row?.recent_models ?? [],
      recentYears: row?.recent_years ?? [],
      recentMaterials: row?.recent_materials ?? [],
    })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
