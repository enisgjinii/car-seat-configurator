import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import { ensureAuditLogTable } from "@/lib/audit-log"
import { ensureDatabaseSchema } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

export async function GET(request: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(request, "editor")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureAuditLogTable()

    const { searchParams } = new URL(request.url)
    const action = searchParams.get("action") || ""
    const entityType = searchParams.get("entityType") || ""
    const userEmail = searchParams.get("userEmail") || ""
    const limit = Math.min(Number(searchParams.get("limit") || "100"), 500)
    const offset = Math.max(Number(searchParams.get("offset") || "0"), 0)

    const { rows } = await sql`
      SELECT
        id,
        user_email,
        user_role,
        action,
        entity_type,
        entity_id,
        entity_name,
        details,
        created_at
      FROM admin_audit_log
      WHERE
        (${action} = '' OR action = ${action})
        AND (${entityType} = '' OR entity_type = ${entityType})
        AND (${userEmail} = '' OR user_email ILIKE ${`%${userEmail}%`})
      ORDER BY created_at DESC
      LIMIT ${limit}
      OFFSET ${offset}
    `

    const { rows: countRows } = await sql`
      SELECT COUNT(*)::int AS total
      FROM admin_audit_log
      WHERE
        (${action} = '' OR action = ${action})
        AND (${entityType} = '' OR entity_type = ${entityType})
        AND (${userEmail} = '' OR user_email ILIKE ${`%${userEmail}%`})
    `

    return NextResponse.json({
      logs: rows,
      total: countRows[0]?.total ?? 0,
      limit,
      offset,
    })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(request, "owner")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureAuditLogTable()
    const { searchParams } = new URL(request.url)
    const olderThanDays = Math.max(Number(searchParams.get("olderThanDays") || "90"), 7)

    const { rowCount } = await sql`
      DELETE FROM admin_audit_log
      WHERE created_at < NOW() - (${olderThanDays} || ' days')::interval
    `

    return NextResponse.json({ deleted: rowCount ?? 0 })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
