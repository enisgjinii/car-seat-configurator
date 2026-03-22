import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { getToken } from "next-auth/jwt"

import {
  canAccessPasswordReset,
  getMinimumRoleForAdminPath,
  hasRequiredRole,
  resolveAdminRole,
} from "@/lib/admin-rbac"
import { getNextAuthSecret } from "@/lib/auth-secret"

function buildUnauthorizedRedirect(request: NextRequest, pathname: string) {
  const unauthorizedUrl = new URL("/admin/unauthorized", request.url)
  unauthorizedUrl.searchParams.set("from", pathname)
  return NextResponse.redirect(unauthorizedUrl)
}

async function handleAdminRoute(request: NextRequest, pathname: string) {
  const token = await getToken({
    req: request,
    secret: getNextAuthSecret(),
  })
  const isAuthPage = pathname === "/admin/login" || pathname === "/admin/signup"
  const isUnauthorizedPage = pathname === "/admin/unauthorized"

  if (!token && !isAuthPage) {
    const loginUrl = new URL("/admin/login", request.url)
    return NextResponse.redirect(loginUrl)
  }

  if (token && isAuthPage) {
    const dashboardUrl = new URL("/admin/dashboard", request.url)
    return NextResponse.redirect(dashboardUrl)
  }

  if (!token || isAuthPage || isUnauthorizedPage) {
    return null
  }

  const currentRole = resolveAdminRole(token.role, token.email)
  const minimumRole = getMinimumRoleForAdminPath(pathname)

  if (!hasRequiredRole(currentRole, minimumRole)) {
    return buildUnauthorizedRedirect(request, pathname)
  }

  if (pathname.startsWith("/admin/password-reset") && !canAccessPasswordReset(token.email)) {
    return buildUnauthorizedRedirect(request, pathname)
  }

  return null
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (request.nextUrl.pathname.startsWith("/models/")) {
    return new NextResponse("Not Found", { status: 404 })
  }

  if (pathname.startsWith("/admin")) {
    const adminResponse = await handleAdminRoute(request, pathname)
    if (adminResponse) {
      return adminResponse
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/models/:path*", "/admin/:path*"],
}
