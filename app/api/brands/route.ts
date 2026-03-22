import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import {
  formatDatabaseError,
  readOptionalString,
  readRequiredString,
  slugifyIdentifier,
} from "@/lib/admin-utils"
import { getRequestUser, logAuditEvent } from "@/lib/audit-log"
import {
  ensureDatabaseSchema,
  ensureSoftDeleteColumns,
  withSoftDeleteColumnsRetry,
} from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

export async function GET(req: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(req, "viewer")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureSoftDeleteColumns()

    const { rows } = await withSoftDeleteColumnsRetry(async () => {
      return await sql`
        SELECT *
        FROM brands
        WHERE deleted_at IS NULL
        ORDER BY name ASC
      `
    })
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
    await ensureSoftDeleteColumns()

    const payload = await req.json()
    const name = readRequiredString(payload.name, "Brand name")
    const requestedSlug = readOptionalString(payload.slug)
    const slug = requestedSlug ? slugifyIdentifier(requestedSlug) : slugifyIdentifier(name)
    const imageUrl = readOptionalString(payload.image_url)

    if (!slug) {
      return NextResponse.json({ error: "Brand slug is required" }, { status: 400 })
    }

    const { rows } = await withSoftDeleteColumnsRetry(async () => {
      return await sql`
        INSERT INTO brands (name, slug, image_url, deleted_at)
        VALUES (${name}, ${slug}, ${imageUrl}, NULL)
        ON CONFLICT (slug) DO UPDATE
        SET
          name = EXCLUDED.name,
          image_url = EXCLUDED.image_url,
          deleted_at = NULL
        RETURNING *;
      `
    })
    const user = await getRequestUser(req)
    await logAuditEvent({
      ...user,
      action: "CREATE",
      entityType: "brand",
      entityId: rows[0]?.id,
      entityName: name,
    })
    return NextResponse.json(rows[0])
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to create brand")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
