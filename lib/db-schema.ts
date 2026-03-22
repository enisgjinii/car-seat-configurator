import bcrypt from "bcryptjs"

import { normalizeAdminRole } from "@/lib/admin-rbac"
import { query, sql } from "@/lib/db"
import { defaultMaterialCatalogItems } from "@/lib/material-catalog"

declare global {
  var __dbSchemaPromise: Promise<void> | undefined
  var __dbSchemaReady: boolean | undefined
  var __dbSchemaVersion: number | undefined
}

const DB_SCHEMA_VERSION = 4

async function columnExists(tableName: string, columnName: string) {
  const { rows } = await sql`
    SELECT 1
    FROM information_schema.columns
    WHERE table_name = ${tableName} AND column_name = ${columnName}
    LIMIT 1
  `

  return Boolean(rows[0])
}

export async function ensureUsersRoleColumn() {
  await sql`
    ALTER TABLE users
    ADD COLUMN IF NOT EXISTS role VARCHAR(32)
  `

  await sql`
    ALTER TABLE users
    ALTER COLUMN role SET DEFAULT 'viewer'
  `

  await sql`
    UPDATE users
    SET role = 'viewer'
    WHERE role IS NULL OR role = ''
  `
}

export async function ensureSoftDeleteColumns() {
  await sql`
    ALTER TABLE brands
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP
  `

  await sql`
    ALTER TABLE models
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP
  `

  await sql`
    ALTER TABLE years
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP
  `

  await sql`
    ALTER TABLE material_catalog
    ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP
  `
}

function isMissingDeletedAtColumnError(error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: string }).code ?? "")
    if (code === "42703") {
      return true
    }
  }

  return error instanceof Error && error.message.toLowerCase().includes("deleted_at")
}

export async function withSoftDeleteColumnsRetry<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation()
  } catch (error) {
    if (!isMissingDeletedAtColumnError(error)) {
      throw error
    }

    await ensureSoftDeleteColumns()
    return await operation()
  }
}

async function isSchemaStateCurrent() {
  if (!(globalThis.__dbSchemaReady && globalThis.__dbSchemaVersion === DB_SCHEMA_VERSION)) {
    return false
  }

  const [hasUserRoleColumn, hasBrandDeletedAtColumn, hasMaterialDeletedAtColumn, hasAuditLogTable] =
    await Promise.all([
      columnExists("users", "role"),
      columnExists("brands", "deleted_at"),
      columnExists("material_catalog", "deleted_at"),
      sql`SELECT 1 FROM information_schema.tables WHERE table_name = 'admin_audit_log' LIMIT 1`.then(
        ({ rows }) => Boolean(rows[0])
      ),
    ])

  return (
    hasUserRoleColumn && hasBrandDeletedAtColumn && hasMaterialDeletedAtColumn && hasAuditLogTable
  )
}

function getSchemaPromise() {
  return globalThis.__dbSchemaPromise ?? null
}

function setSchemaPromise(promise: Promise<void> | null) {
  globalThis.__dbSchemaPromise = promise ?? undefined
}

async function initializeSchema() {
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`

  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(32) NOT NULL DEFAULT 'viewer',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `

  await sql`
    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      token_hash VARCHAR(255) NOT NULL UNIQUE,
      expires_at TIMESTAMP NOT NULL,
      used_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `

  await sql`
    SELECT 1
  `

  await ensureUsersRoleColumn()

  await sql`
    CREATE TABLE IF NOT EXISTS brands (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NOT NULL UNIQUE,
      image_url TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `

  await sql`
    CREATE TABLE IF NOT EXISTS models (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      brand_id UUID REFERENCES brands(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      slug VARCHAR(255) NOT NULL,
      seat_capacity INTEGER DEFAULT 5,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(brand_id, slug)
    );
  `

  await sql`
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'models' AND column_name = 'seat_capacity'
      ) THEN
        ALTER TABLE models ADD COLUMN seat_capacity INTEGER DEFAULT 5;
      END IF;
    END $$;
  `

  await sql`
    CREATE TABLE IF NOT EXISTS years (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      year INTEGER NOT NULL UNIQUE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `

  await sql`
    CREATE TABLE IF NOT EXISTS settings (
      key VARCHAR(255) PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `

  await sql`
    CREATE TABLE IF NOT EXISTS material_catalog (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      material_key VARCHAR(255) NOT NULL UNIQUE,
      legacy_id VARCHAR(255) NOT NULL,
      category VARCHAR(50) NOT NULL,
      design_id VARCHAR(255) NOT NULL,
      design_name VARCHAR(255) NOT NULL,
      option_name VARCHAR(255) NOT NULL,
      option_code VARCHAR(255) NOT NULL,
      texture_value TEXT NOT NULL,
      price NUMERIC(10, 2) DEFAULT 0,
      sort_order INTEGER DEFAULT 0,
      is_active BOOLEAN DEFAULT TRUE,
      allowed_parts TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `

  await ensureSoftDeleteColumns()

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

  const [{ rows: adminRows }, { rows: materialCountRows }] = await Promise.all([
    sql`SELECT id FROM users WHERE LOWER(email) = 'admin@example.com' LIMIT 1`,
    sql`SELECT COUNT(*)::int AS count FROM material_catalog`,
  ])

  if (!adminRows[0]) {
    const hashedPassword = await bcrypt.hash("admin123", 10)
    await sql`
      INSERT INTO users (name, email, password, role)
      VALUES ('Admin', 'admin@example.com', ${hashedPassword}, 'owner')
      ON CONFLICT (email) DO NOTHING;
    `
  }

  await sql`
    UPDATE users
    SET role = CASE
      WHEN LOWER(email) = 'admin@example.com' OR LOWER(email) = 'gjinienis148@gmail.com'
        THEN 'owner'
      ELSE 'admin'
    END
    WHERE
      role IS NULL
      OR role = ''
      OR LOWER(email) = 'admin@example.com'
      OR LOWER(email) = 'gjinienis148@gmail.com';
  `

  const { rows: usersWithRoles } = await sql`SELECT id, role FROM users`

  for (const user of usersWithRoles) {
    const normalizedRole = normalizeAdminRole(user.role)
    if (normalizedRole !== user.role) {
      await sql`UPDATE users SET role = ${normalizedRole} WHERE id = ${user.id}`
    }
  }

  await sql`
    DELETE FROM password_reset_tokens
    WHERE used_at IS NOT NULL OR expires_at < NOW()
  `

  if ((materialCountRows[0]?.count ?? 0) === 0) {
    for (const item of defaultMaterialCatalogItems) {
      await query(
        `
          INSERT INTO material_catalog (
            material_key,
            legacy_id,
            category,
            design_id,
            design_name,
            option_name,
            option_code,
            texture_value,
            price,
            sort_order,
            is_active,
            allowed_parts
          )
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
          ON CONFLICT (material_key) DO NOTHING
        `,
        [
          item.material_key,
          item.legacy_id,
          item.category,
          item.design_id,
          item.design_name,
          item.option_name,
          item.option_code,
          item.texture_value,
          item.price,
          item.sort_order,
          item.is_active,
          item.allowed_parts,
        ]
      )
    }
  }
}

export async function ensureDatabaseSchema() {
  const isSchemaCurrent = await isSchemaStateCurrent()

  if (isSchemaCurrent) {
    return
  }

  if (globalThis.__dbSchemaReady && globalThis.__dbSchemaVersion === DB_SCHEMA_VERSION) {
    setSchemaPromise(null)
  }

  globalThis.__dbSchemaReady = false
  globalThis.__dbSchemaVersion = undefined

  let schemaPromise = getSchemaPromise()

  if (!schemaPromise) {
    schemaPromise = initializeSchema()
      .then(() => {
        globalThis.__dbSchemaReady = true
        globalThis.__dbSchemaVersion = DB_SCHEMA_VERSION
      })
      .catch((error) => {
        globalThis.__dbSchemaReady = false
        globalThis.__dbSchemaVersion = undefined
        setSchemaPromise(null)
        throw error
      })

    setSchemaPromise(schemaPromise)
  }

  await schemaPromise
}
