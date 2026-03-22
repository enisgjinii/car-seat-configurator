import { sql } from "@vercel/postgres"
import { NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"

import { isReservedOwnerEmail, normalizeAdminRole } from "@/lib/admin-rbac"
import { formatDatabaseError } from "@/lib/admin-utils"
import { getNextAuthSecret } from "@/lib/auth-secret"
import { ensureDatabaseSchema, ensureUsersRoleColumn } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const unauthorizedResponse = await requireRouteAuth(request, "owner")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureUsersRoleColumn()

    const { id } = await params
    const payload = await request.json()
    const nextRole = normalizeAdminRole(payload.role)

    const token = await getToken({
      req: request,
      secret: getNextAuthSecret(),
    })

    const currentActorId = typeof token?.id === "string" ? token.id : null

    const { rows: existingUsers } =
      await sql`SELECT id, email, role FROM users WHERE id = ${id} LIMIT 1`
    const existingUser = existingUsers[0]

    if (!existingUser) {
      return NextResponse.json({ error: "User not found." }, { status: 404 })
    }

    if (currentActorId === id && nextRole !== normalizeAdminRole(existingUser.role)) {
      return NextResponse.json(
        { error: "You cannot change your own role from this screen." },
        { status: 400 }
      )
    }

    if (isReservedOwnerEmail(existingUser.email) && nextRole !== "owner") {
      return NextResponse.json(
        { error: "This super admin account must remain an owner." },
        { status: 400 }
      )
    }

    if (normalizeAdminRole(existingUser.role) === "owner" && nextRole !== "owner") {
      const { rows: ownerCountRows } =
        await sql`SELECT COUNT(*)::int AS count FROM users WHERE role = 'owner'`
      const ownerCount = ownerCountRows[0]?.count ?? 0

      if (ownerCount <= 1) {
        return NextResponse.json(
          { error: "At least one owner account must remain assigned." },
          { status: 400 }
        )
      }
    }

    const { rows } = await sql`
      UPDATE users
      SET role = ${nextRole}
      WHERE id = ${id}
      RETURNING id, name, email, role, created_at
    `

    return NextResponse.json(rows[0])
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to update user role")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
