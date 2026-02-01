import { sql } from "@vercel/postgres"
import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"

import { authOptions } from "@/lib/auth"

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const resolvedParams = await params
  const { id } = resolvedParams

  try {
    const { brand_id, name, slug, seat_capacity = 5 } = await req.json()
    const { rows } = await sql`
      UPDATE models 
      SET brand_id=${brand_id}, name=${name}, slug=${slug}, seat_capacity=${seat_capacity}
      WHERE id=${id}
      RETURNING *;
    `
    return NextResponse.json(rows[0])
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions)
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const resolvedParams = await params
  const { id } = resolvedParams

  try {
    await sql`DELETE FROM models WHERE id=${id}`
    return NextResponse.json({ message: "Deleted successfully" })
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 })
  }
}
