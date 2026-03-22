import { sql } from "@vercel/postgres"
import bcrypt from "bcryptjs"
import { NextResponse } from "next/server"

import { normalizeAdminRole } from "@/lib/admin-rbac"
import { ensureDatabaseSchema, ensureUsersRoleColumn } from "@/lib/db-schema"

export async function POST(req: Request) {
  try {
    await ensureDatabaseSchema()
    await ensureUsersRoleColumn()

    const { name, email, password } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    const { rows: userCountRows } = await sql`SELECT COUNT(*)::int AS count FROM users`
    const existingUserCount = userCountRows[0]?.count ?? 0

    if (existingUserCount > 0) {
      return NextResponse.json(
        { error: "Public signup is disabled. Ask an owner to create your account." },
        { status: 403 }
      )
    }

    const { rows: existingUsers } = await sql`SELECT * FROM users WHERE email=${email}`
    if (existingUsers.length > 0) {
      return NextResponse.json({ error: "User already exists" }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const role = normalizeAdminRole("owner")

    const { rows } = await sql`
      INSERT INTO users (name, email, password, role)
      VALUES (${name}, ${email}, ${hashedPassword}, ${role})
      RETURNING id, name, email, role;
    `

    return NextResponse.json(rows[0])
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
