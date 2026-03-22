import { sql } from "@vercel/postgres"
import bcrypt from "bcryptjs"
import { NextResponse } from "next/server"

import { ensureDatabaseSchema, ensureUsersRoleColumn } from "@/lib/db-schema"
import { hashPasswordResetToken } from "@/lib/password-reset"

export async function POST(request: Request) {
  try {
    await ensureDatabaseSchema()
    await ensureUsersRoleColumn()

    const payload = await request.json()
    const token = typeof payload.token === "string" ? payload.token.trim() : ""
    const password = typeof payload.password === "string" ? payload.password : ""

    if (!token || !password) {
      return NextResponse.json({ error: "Token and new password are required." }, { status: 400 })
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Use at least 8 characters for the new password." },
        { status: 400 }
      )
    }

    const tokenHash = hashPasswordResetToken(token)
    const { rows } = await sql`
      SELECT password_reset_tokens.id, password_reset_tokens.user_id
      FROM password_reset_tokens
      WHERE token_hash = ${tokenHash}
        AND used_at IS NULL
        AND expires_at > NOW()
      LIMIT 1
    `

    const resetToken = rows[0]

    if (!resetToken) {
      return NextResponse.json(
        { error: "This reset link is invalid or has expired." },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    await sql`UPDATE users SET password = ${hashedPassword} WHERE id = ${resetToken.user_id}`
    await sql`
      UPDATE password_reset_tokens
      SET used_at = NOW()
      WHERE user_id = ${resetToken.user_id}
    `

    return NextResponse.json({ message: "Password updated successfully." })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to reset password." },
      { status: 500 }
    )
  }
}
