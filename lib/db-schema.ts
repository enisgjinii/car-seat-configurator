import bcrypt from "bcryptjs"

import { normalizeAdminRole } from "@/lib/admin-rbac"
import { query, sql } from "@/lib/db"
import { defaultMaterialCatalogItems } from "@/lib/material-catalog"

declare global {
  var __dbSchemaPromise: Promise<void> | undefined
  var __dbSchemaReady: boolean | undefined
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
    DO $$
    BEGIN
      IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_name = 'users' AND column_name = 'role'
      ) THEN
        ALTER TABLE users ADD COLUMN role VARCHAR(32) DEFAULT 'viewer';
      END IF;
    END $$;
  `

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
  if (globalThis.__dbSchemaReady) {
    return
  }

  let schemaPromise = getSchemaPromise()

  if (!schemaPromise) {
    schemaPromise = initializeSchema()
      .then(() => {
        globalThis.__dbSchemaReady = true
      })
      .catch((error) => {
        globalThis.__dbSchemaReady = false
        setSchemaPromise(null)
        throw error
      })

    setSchemaPromise(schemaPromise)
  }

  await schemaPromise
}
