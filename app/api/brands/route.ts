import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const { rows } = await sql`SELECT * FROM brands ORDER BY name ASC`;
    return NextResponse.json(rows);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { name, slug, image_url } = await req.json();
    
    // Simple validation
    if (!name || !slug) {
        return NextResponse.json({ error: "Name and Slug are required" }, { status: 400 });
    }

    const { rows } = await sql`
      INSERT INTO brands (name, slug, image_url)
      VALUES (${name}, ${slug}, ${image_url})
      RETURNING *;
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
