import { sql } from "@vercel/postgres"
import bcrypt from "bcryptjs"
import { NextRequest, NextResponse } from "next/server"

import { isReservedOwnerEmail, normalizeAdminRole } from "@/lib/admin-rbac"
import { formatDatabaseError, readRequiredString } from "@/lib/admin-utils"
import { ensureDatabaseSchema, ensureUsersRoleColumn } from "@/lib/db-schema"
import { requireRouteAuth } from "@/lib/route-auth"

export async function GET(request: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(request, "owner")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureUsersRoleColumn()

    const { rows } = await sql`
      SELECT id, name, email, role, created_at
      FROM users
      ORDER BY created_at ASC, email ASC
    `

    return NextResponse.json({ items: rows })
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to load users")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}

export async function POST(request: NextRequest) {
  const unauthorizedResponse = await requireRouteAuth(request, "owner")
  if (unauthorizedResponse) {
    return unauthorizedResponse
  }

  try {
    await ensureDatabaseSchema()
    await ensureUsersRoleColumn()

    const payload = await request.json()
    const name = readRequiredString(payload.name, "Name")
    const email = readRequiredString(payload.email, "Email").toLowerCase()
    const password = readRequiredString(payload.password, "Password")
    const role = isReservedOwnerEmail(email) ? "owner" : normalizeAdminRole(payload.role)

    const { rows: existingUsers } = await sql`SELECT id FROM users WHERE email = ${email}`

    if (existingUsers.length > 0) {
      return NextResponse.json({ error: "A user with that email already exists." }, { status: 409 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const { rows } = await sql`
      INSERT INTO users (name, email, password, role)
      VALUES (${name}, ${email}, ${hashedPassword}, ${role})
      RETURNING id, name, email, role, created_at
    `

    return NextResponse.json(rows[0], { status: 201 })
  } catch (error) {
    const formattedError = formatDatabaseError(error, "Failed to create user")
    return NextResponse.json({ error: formattedError.message }, { status: formattedError.status })
  }
}
