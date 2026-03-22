import { sql } from "@vercel/postgres"
import { NextResponse } from "next/server"

import { ensureDatabaseSchema, ensureUsersRoleColumn } from "@/lib/db-schema"
import {
  createPasswordResetToken,
  getForgotPasswordSuccessMessage,
  getPasswordResetBaseUrl,
  getPasswordResetSupportEmail,
  shouldExposeDevelopmentResetLink,
} from "@/lib/password-reset"

export async function POST(request: Request) {
  try {
    await ensureDatabaseSchema()
    await ensureUsersRoleColumn()

    const payload = await request.json()
    const email = typeof payload.email === "string" ? payload.email.trim().toLowerCase() : ""

    if (!email) {
      return NextResponse.json({ error: "Email is required." }, { status: 400 })
    }

    const { rows } = await sql`
      SELECT id
      FROM users
      WHERE LOWER(email) = ${email}
      LIMIT 1
    `

    const user = rows[0]

    if (user) {
      const { token, tokenHash, expiresAt } = createPasswordResetToken()

      await sql`DELETE FROM password_reset_tokens WHERE user_id = ${user.id}`
      await sql`
        INSERT INTO password_reset_tokens (user_id, token_hash, expires_at)
        VALUES (${user.id}, ${tokenHash}, ${expiresAt.toISOString()})
      `

      const response: {
        message: string
        supportEmail: string
        resetUrl?: string
      } = {
        message: getForgotPasswordSuccessMessage(),
        supportEmail: getPasswordResetSupportEmail(),
      }

      if (shouldExposeDevelopmentResetLink()) {
        response.resetUrl = `${getPasswordResetBaseUrl(request)}/admin/reset-password?token=${token}`
      }

      return NextResponse.json(response)
    }

    return NextResponse.json({
      message: getForgotPasswordSuccessMessage(),
      supportEmail: getPasswordResetSupportEmail(),
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to prepare password reset." },
      { status: 500 }
    )
  }
}
