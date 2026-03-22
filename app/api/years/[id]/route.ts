import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"

import { formatDatabaseError } from "@/lib/admin-utils"
import { ensureDatabaseSchema, ensureSoftDeleteColumns } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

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
      UPDATE years
      SET deleted_at = CURRENT_TIMESTAMP
      WHERE id = ${id} AND deleted_at IS NULL
    `

    if (rowCount === 0) {
      return NextResponse.json({ error: "Year not found" }, { status: 404 })
    }

    return NextResponse.json({ message: "Moved to trash successfully" })
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to delete year")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
