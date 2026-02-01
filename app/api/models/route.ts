import { sql } from "@vercel/postgres"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"

export async function GET() {
  try {
    const { rows } = await sql`
      SELECT models.*, brands.name as brand_name 
      FROM models 
      LEFT JOIN brands ON models.brand_id = brands.id 
      ORDER BY brands.name ASC, models.name ASC
    `
    return NextResponse.json(rows)
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  try {
    const { brand_id, name, slug, seat_capacity = 5 } = await req.json()

    // Simple validation
    if (!brand_id || !name || !slug) {
      return NextResponse.json({ error: "Brand, Name and Slug are required" }, { status: 400 })
    }

    const { rows } = await sql`
      INSERT INTO models (brand_id, name, slug, seat_capacity)
      VALUES (${brand_id}, ${name}, ${slug}, ${seat_capacity})
      RETURNING *;
    `
    return NextResponse.json(rows[0])
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
