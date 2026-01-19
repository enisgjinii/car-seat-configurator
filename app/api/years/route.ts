import { sql } from '@vercel/postgres';
import { NextResponse } from 'next/server';
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const { rows } = await sql`SELECT * FROM years ORDER BY year DESC`;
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
    const { year } = await req.json();
    
    // Simple validation
    if (!year || isNaN(parseInt(year))) {
        return NextResponse.json({ error: "Year is required and must be a number" }, { status: 400 });
    }

    const { rows } = await sql`
      INSERT INTO years (year)
      VALUES (${parseInt(year)})
      RETURNING *;
    `;
    return NextResponse.json(rows[0]);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 500 });
  }
}
