export const ADMIN_ROLES = ["viewer", "editor", "admin", "owner"] as const

export type AdminRole = (typeof ADMIN_ROLES)[number]

export const RESERVED_OWNER_EMAILS = ["admin@example.com", "gjinienis148@gmail.com"] as const

const ADMIN_ROLE_RANK: Record<AdminRole, number> = {
  viewer: 1,
  editor: 2,
  admin: 3,
  owner: 4,
}

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  viewer: "Viewer",
  editor: "Editor",
  admin: "Admin",
  owner: "Owner",
}

export function normalizeAdminRole(value: unknown): AdminRole {
  return typeof value === "string" && ADMIN_ROLES.includes(value as AdminRole)
    ? (value as AdminRole)
    : "viewer"
}

export function normalizeAdminEmail(value: unknown): string {
  return typeof value === "string" ? value.trim().toLowerCase() : ""
}

export function isReservedOwnerEmail(value: unknown): boolean {
  const normalizedEmail = normalizeAdminEmail(value)
  return RESERVED_OWNER_EMAILS.includes(normalizedEmail as (typeof RESERVED_OWNER_EMAILS)[number])
}

export function resolveAdminRole(role: unknown, email?: unknown): AdminRole {
  if (isReservedOwnerEmail(email)) {
    return "owner"
  }

  return normalizeAdminRole(role)
}

export function hasRequiredRole(role: AdminRole, minimumRole: AdminRole): boolean {
  return ADMIN_ROLE_RANK[role] >= ADMIN_ROLE_RANK[minimumRole]
}

export function canManageCatalog(role: AdminRole): boolean {
  return hasRequiredRole(role, "editor")
}

export function canAccessSettings(role: AdminRole): boolean {
  return hasRequiredRole(role, "admin")
}

export function canManageUsers(role: AdminRole): boolean {
  return hasRequiredRole(role, "owner")
}

export const ADMIN_NAV_ITEMS = [
  { text: "Dashboard", href: "/admin/dashboard", minimumRole: "viewer" },
  { text: "Brands", href: "/admin/brands", minimumRole: "viewer" },
  { text: "Models", href: "/admin/models", minimumRole: "viewer" },
  { text: "Materials", href: "/admin/materials", minimumRole: "viewer" },
  { text: "Years", href: "/admin/years", minimumRole: "viewer" },
  { text: "Settings", href: "/admin/settings", minimumRole: "admin" },
] as const satisfies Array<{
  text: string
  href: string
  minimumRole: AdminRole
}>

const ADMIN_PATH_MINIMUM_ROLES: Array<{ prefix: string; minimumRole: AdminRole }> = [
  { prefix: "/admin/settings", minimumRole: "admin" },
  { prefix: "/admin/dashboard", minimumRole: "viewer" },
  { prefix: "/admin/brands", minimumRole: "viewer" },
  { prefix: "/admin/models", minimumRole: "viewer" },
  { prefix: "/admin/materials", minimumRole: "viewer" },
  { prefix: "/admin/years", minimumRole: "viewer" },
]

export function getMinimumRoleForAdminPath(pathname: string): AdminRole {
  const matchedRule = ADMIN_PATH_MINIMUM_ROLES.find((rule) => pathname.startsWith(rule.prefix))
  return matchedRule?.minimumRole ?? "viewer"
}
