import { sql } from "@vercel/postgres"
import { NextRequest } from "next/server"
import { getToken } from "next-auth/jwt"

import { resolveAdminRole } from "@/lib/admin-rbac"
import { getNextAuthSecret } from "@/lib/auth-secret"

export type AuditAction = "CREATE" | "UPDATE" | "DELETE" | "RESTORE"
export type AuditEntityType = "brand" | "model" | "year" | "material" | "user" | "setting"

export interface AuditLogEntry {
  userEmail: string
  userRole: string
  action: AuditAction
  entityType: AuditEntityType
  entityId?: string | null
  entityName?: string | null
  details?: Record<string, unknown> | null
}

let auditTableEnsured = false

export async function ensureAuditLogTable(): Promise<void> {
  if (auditTableEnsured) return
  await sql`
    CREATE TABLE IF NOT EXISTS admin_audit_log (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      user_email VARCHAR(255),
      user_role VARCHAR(32),
      action VARCHAR(32) NOT NULL,
      entity_type VARCHAR(64) NOT NULL,
      entity_id VARCHAR(255),
      entity_name VARCHAR(255),
      details JSONB,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `
  auditTableEnsured = true
}

export async function logAuditEvent(entry: AuditLogEntry): Promise<void> {
  try {
    await ensureAuditLogTable()
    const detailsJson = entry.details ? JSON.stringify(entry.details) : null
    await sql`
      INSERT INTO admin_audit_log (user_email, user_role, action, entity_type, entity_id, entity_name, details)
      VALUES (
        ${entry.userEmail},
        ${entry.userRole},
        ${entry.action},
        ${entry.entityType},
        ${entry.entityId ?? null},
        ${entry.entityName ?? null},
        ${detailsJson}::jsonb
      )
    `
  } catch {
    // Audit logging must never break main functionality
  }
}

export async function getRequestUser(
  request: NextRequest
): Promise<{ userEmail: string; userRole: string }> {
  try {
    const token = await getToken({ req: request, secret: getNextAuthSecret() })
    if (!token) return { userEmail: "unknown", userRole: "viewer" }
    const role = resolveAdminRole(token.role, token.email)
    return { userEmail: String(token.email ?? "unknown"), userRole: role }
  } catch {
    return { userEmail: "unknown", userRole: "viewer" }
  }
}
