import { sql } from "@vercel/postgres"
import bcrypt from "bcryptjs"
import { NextResponse } from "next/server"

export async function GET() {
  try {
    // 0. Enable UUID extension
    await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp";`

    // 1. Create Users Table
    await sql`
      CREATE TABLE IF NOT EXISTS users (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `

    // 2. Create Brands Table
    await sql`
      CREATE TABLE IF NOT EXISTS brands (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        slug VARCHAR(255) NOT NULL UNIQUE,
        image_url TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `

    // 3. Create Models Table with seat_capacity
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

    // Add seat_capacity column if it doesn't exist (for existing databases)
    await sql`
      DO $$
      BEGIN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name = 'models' AND column_name = 'seat_capacity') THEN
          ALTER TABLE models ADD COLUMN seat_capacity INTEGER DEFAULT 5;
        END IF;
      END $$;
    `

    // 4. Create Years Table
    await sql`
      CREATE TABLE IF NOT EXISTS years (
        id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
        year INTEGER NOT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `

    // 5. Create Settings Table
    await sql`
      CREATE TABLE IF NOT EXISTS settings (
        key VARCHAR(255) PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `

    // 6. Seed Initial Admin User if not exists
    const hashedPassword = await bcrypt.hash("admin123", 10)
    // We used to use ON CONFLICT DO NOTHING, but let's check first to avoid issues if needed
    // Actually ON CONFLICT is fine for UNIQUE email
    await sql`
      INSERT INTO users (name, email, password)
      VALUES ('Admin', 'admin@example.com', ${hashedPassword})
      ON CONFLICT (email) DO NOTHING;
    `

    return NextResponse.json({ message: "Database initialized successfully" })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
