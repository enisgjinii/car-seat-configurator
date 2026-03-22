export class AdminRouteError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "AdminRouteError"
    this.status = status
  }
}

export class AdminRequestError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = "AdminRequestError"
    this.status = status
  }
}

export type AdminRouter = {
  push: (href: string) => void
}

export function slugifyIdentifier(value: string): string {
  const normalized = value.toLowerCase().trim()
  let slug = ""
  let previousWasDash = false

  for (const character of normalized) {
    const isAlpha = character >= "a" && character <= "z"
    const isNumeric = character >= "0" && character <= "9"

    if (isAlpha || isNumeric) {
      slug += character
      previousWasDash = false
      continue
    }

    if (!previousWasDash && slug.length > 0) {
      slug += "-"
      previousWasDash = true
    }
  }

  return slug.endsWith("-") ? slug.slice(0, -1) : slug
}

export function getErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message.trim()) {
    return error.message
  }

  return fallback
}

export function handleAdminRequestError(error: unknown, router: AdminRouter): boolean {
  if (!(error instanceof AdminRequestError)) {
    return false
  }

  if (error.status === 401) {
    router.push("/admin/login")
    return true
  }

  if (error.status === 403) {
    router.push("/admin/unauthorized")
    return true
  }

  return false
}

export function readRequiredString(value: unknown, fieldName: string): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new AdminRouteError(400, `${fieldName} is required`)
  }

  return value.trim()
}

export function readOptionalString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null
  }

  const normalized = value.trim()
  return normalized.length > 0 ? normalized : null
}

export function readIntegerInRange(
  value: unknown,
  fieldName: string,
  {
    min,
    max,
  }: {
    min: number
    max: number
  }
): number {
  const parsed = Number(value)

  if (!Number.isInteger(parsed)) {
    throw new AdminRouteError(400, `${fieldName} must be a whole number`)
  }

  if (parsed < min || parsed > max) {
    throw new AdminRouteError(400, `${fieldName} must be between ${min} and ${max}`)
  }

  return parsed
}

export function readNonNegativeNumber(value: unknown, fieldName: string): number {
  const parsed = Number(value)

  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new AdminRouteError(400, `${fieldName} must be zero or greater`)
  }

  return parsed
}

export function formatDatabaseError(error: unknown, fallback: string): AdminRouteError {
  if (error instanceof AdminRouteError) {
    return error
  }

  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: string }).code ?? "")

    if (code === "23505") {
      return new AdminRouteError(409, "That record already exists.")
    }

    if (code === "23503") {
      return new AdminRouteError(400, "That related record could not be found.")
    }
  }

  return new AdminRouteError(500, getErrorMessage(error, fallback))
}

export async function adminFetchJson<T>(input: RequestInfo | URL, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    cache: "no-store",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  })

  const rawText = await response.text()
  let data: unknown = null

  if (rawText) {
    try {
      data = JSON.parse(rawText) as unknown
    } catch {
      if (!response.ok) {
        throw new AdminRequestError(
          response.status,
          `Request failed with status ${response.status}`
        )
      }

      throw new AdminRequestError(
        500,
        "The server returned an unexpected response format. Please try again."
      )
    }
  }

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data && typeof data.error === "string"
        ? data.error
        : `Request failed with status ${response.status}`

    throw new AdminRequestError(response.status, message)
  }

  return data as T
}
