import { normalizeSeatCapacity } from "@/lib/seat-selection"

export interface VehicleBrand {
  id: string
  name: string
  slug: string
  image_url: string | null
  created_at?: string
}

export interface VehicleModel {
  id: string
  brand_id: string
  brand_name?: string
  name: string
  slug: string
  seat_capacity: number
  created_at?: string
}

export interface VehicleYear {
  id: string
  year: number
  created_at?: string
}

export interface VehicleCatalog {
  brands: VehicleBrand[]
  models: VehicleModel[]
  years: VehicleYear[]
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : ""
}

export function normalizeVehicleBrand(value: unknown): VehicleBrand {
  const record =
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {}

  return {
    id: asString(record.id),
    name: asString(record.name),
    slug: asString(record.slug),
    image_url: asString(record.image_url) || null,
    created_at: asString(record.created_at) || undefined,
  }
}

export function normalizeVehicleModel(value: unknown): VehicleModel {
  const record =
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {}

  return {
    id: asString(record.id),
    brand_id: asString(record.brand_id),
    brand_name: asString(record.brand_name) || undefined,
    name: asString(record.name),
    slug: asString(record.slug),
    seat_capacity: normalizeSeatCapacity(record.seat_capacity),
    created_at: asString(record.created_at) || undefined,
  }
}

export function normalizeVehicleYear(value: unknown): VehicleYear {
  const record =
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {}
  const numericYear =
    typeof record.year === "number" ? record.year : Number.parseInt(asString(record.year), 10)

  return {
    id: asString(record.id),
    year: Number.isFinite(numericYear) ? numericYear : new Date().getFullYear(),
    created_at: asString(record.created_at) || undefined,
  }
}

export function normalizeVehicleCatalog(value: unknown): VehicleCatalog {
  const record =
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {}

  return {
    brands: Array.isArray(record.brands)
      ? record.brands.map((brand) => normalizeVehicleBrand(brand))
      : [],
    models: Array.isArray(record.models)
      ? record.models.map((model) => normalizeVehicleModel(model))
      : [],
    years: Array.isArray(record.years)
      ? record.years.map((year) => normalizeVehicleYear(year))
      : [],
  }
}
