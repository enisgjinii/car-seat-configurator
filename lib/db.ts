import { sql } from "@vercel/postgres"

export async function query(queryString: string, values: any[] = []) {
  try {
    return await sql.query(queryString, values)
  } catch (error) {
    console.error("Database Error:", error)
    throw new Error("Failed to fetch data from database.")
  }
}

export async function getSetting(key: string): Promise<string | null> {
  try {
    const { rows } = await sql`SELECT value FROM settings WHERE key = ${key} LIMIT 1`
    return rows[0]?.value || null
  } catch {
    return null
  }
}

export { sql } from "@vercel/postgres"
