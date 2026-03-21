import { sql } from "@vercel/postgres"
import bcrypt from "bcryptjs"
import { AuthOptions } from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"

import { normalizeAdminRole } from "@/lib/admin-rbac"
import { ensureNextAuthDevEnv, getNextAuthSecret } from "@/lib/auth-secret"
import { ensureDatabaseSchema } from "@/lib/db-schema"

ensureNextAuthDevEnv()

export const authOptions: AuthOptions = {
  secret: getNextAuthSecret(),
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email", placeholder: "admin@example.com" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        await ensureDatabaseSchema()

        const { rows } = await sql`SELECT * FROM users WHERE email=${credentials.email}`
        const user = rows[0]

        if (user && (await bcrypt.compare(credentials.password, user.password))) {
          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: normalizeAdminRole(user.role),
          }
        }
        return null
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/admin/login",
  },
  callbacks: {
    async session({ session, token }) {
      if (session.user) {
        session.user.id = typeof token.id === "string" ? token.id : ""
        session.user.role = normalizeAdminRole(token.role)
      }

      return session
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id
        token.role = normalizeAdminRole(user.role)
      }
      return token
    },
  },
}
