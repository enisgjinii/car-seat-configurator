import { sql } from "@vercel/postgres"

export async function query(queryString: string, values: any[] = []) {
  try {
    return await sql.query(queryString, values)
  } catch (error) {
    console.error("Database Error:", error)
    throw new Error("Failed to fetch data from database.")
  }
}

export { sql } from "@vercel/postgres"
