export const ADMIN_ROLES = ["viewer", "editor", "admin", "owner"] as const

export type AdminRole = (typeof ADMIN_ROLES)[number]
export const ADMIN_NAV_SECTIONS = [
  "Overview",
  "Catalog",
  "Administration",
  "Documentation",
  "Insights",
] as const
export type AdminNavSection = (typeof ADMIN_NAV_SECTIONS)[number]

export const RESERVED_OWNER_EMAILS = ["admin@example.com", "gjinienis148@gmail.com"] as const
export const PASSWORD_RESET_OWNER_EMAIL = "gjinienis148@gmail.com" as const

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

export function canAccessPasswordReset(email: unknown): boolean {
  return normalizeAdminEmail(email) === PASSWORD_RESET_OWNER_EMAIL
}

export const ADMIN_NAV_ITEMS = [
  { text: "Dashboard", href: "/admin/dashboard", minimumRole: "viewer", section: "Overview" },
  { text: "Brands", href: "/admin/brands", minimumRole: "viewer", section: "Catalog" },
  { text: "Models", href: "/admin/models", minimumRole: "viewer", section: "Catalog" },
  { text: "Materials", href: "/admin/materials", minimumRole: "viewer", section: "Catalog" },
  { text: "Years", href: "/admin/years", minimumRole: "viewer", section: "Catalog" },
  { text: "Trash", href: "/admin/trash", minimumRole: "editor", section: "Catalog" },
  { text: "Settings", href: "/admin/settings", minimumRole: "admin", section: "Administration" },
  { text: "Users", href: "/admin/users", minimumRole: "owner", section: "Administration" },
  {
    text: "Password Reset",
    href: "/admin/password-reset",
    minimumRole: "owner",
    section: "Administration",
  },
  { text: "REST API", href: "/admin/rest-api", minimumRole: "viewer", section: "Documentation" },
  {
    text: "System Map",
    href: "/admin/system-map",
    minimumRole: "viewer",
    section: "Documentation",
  },
  {
    text: "Analytics",
    href: "/admin/analytics",
    minimumRole: "viewer",
    section: "Insights",
  },
  {
    text: "Audit Log",
    href: "/admin/audit-log",
    minimumRole: "editor",
    section: "Insights",
  },
] as const satisfies Array<{
  text: string
  href: string
  minimumRole: AdminRole
  section: AdminNavSection
}>

const ADMIN_PATH_MINIMUM_ROLES: Array<{ prefix: string; minimumRole: AdminRole }> = [
  { prefix: "/admin/password-reset", minimumRole: "owner" },
  { prefix: "/admin/users", minimumRole: "owner" },
  { prefix: "/admin/settings", minimumRole: "admin" },
  { prefix: "/admin/dashboard", minimumRole: "viewer" },
  { prefix: "/admin/brands", minimumRole: "viewer" },
  { prefix: "/admin/models", minimumRole: "viewer" },
  { prefix: "/admin/materials", minimumRole: "viewer" },
  { prefix: "/admin/years", minimumRole: "viewer" },
  { prefix: "/admin/trash", minimumRole: "editor" },
  { prefix: "/admin/rest-api", minimumRole: "viewer" },
  { prefix: "/admin/system-map", minimumRole: "viewer" },
  { prefix: "/admin/analytics", minimumRole: "viewer" },
  { prefix: "/admin/audit-log", minimumRole: "editor" },
]

export function getMinimumRoleForAdminPath(pathname: string): AdminRole {
  const matchedRule = ADMIN_PATH_MINIMUM_ROLES.find((rule) => pathname.startsWith(rule.prefix))
  return matchedRule?.minimumRole ?? "viewer"
}
