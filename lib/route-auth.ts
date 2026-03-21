import { type NextRequest, NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"

import { type AdminRole, hasRequiredRole, resolveAdminRole } from "@/lib/admin-rbac"
import { getNextAuthSecret } from "@/lib/auth-secret"

export async function requireRouteAuth(request: NextRequest, minimumRole: AdminRole = "viewer") {
  const token = await getToken({
    req: request,
    secret: getNextAuthSecret(),
  })

  if (!token) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const currentRole = resolveAdminRole(token.role, token.email)

  if (!hasRequiredRole(currentRole, minimumRole)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 })
  }

  return null
}
