import {
  isSeatSelection,
  SEAT_SELECTION_COUNTS,
  type SeatSelection as CheckoutSeatSelection,
} from "@/lib/seat-selection"

export const CHECKOUT_STORAGE_KEY = "checkoutData"
export const SAVED_DESIGNS_STORAGE_KEY = "savedCheckoutDesigns"
export const CHECKOUT_SHARE_QUERY_PARAM = "config"
export const CONFIGURATOR_RESUME_FLAG_KEY = "resumeConfiguratorFromCheckout"

export type CheckoutPart = "center" | "side" | "thread" | "head"

export interface CheckoutVehicleInfo {
  brand: string
  model: string
  year: string
}

export type CheckoutAppliedMaterials = Record<CheckoutPart, { id: string; price: number } | null>

export type CheckoutPartColors = Record<CheckoutPart, string>

export interface CheckoutHeadrestDecalSettings {
  offsetX: number
  offsetY: number
  scale: number
  imageUrl: string | null
}

export interface CheckoutData {
  vehicleInfo: CheckoutVehicleInfo
  seatSelection: CheckoutSeatSelection
  partColors: CheckoutPartColors
  totalPrice: number
  seatPreviewImages: string[]
  appliedMaterials: CheckoutAppliedMaterials
  headrestDecalSettings: CheckoutHeadrestDecalSettings
}

export interface SavedCheckoutDesign {
  id: string
  savedAt: string
  data: CheckoutData
}

const CHECKOUT_PARTS: CheckoutPart[] = ["center", "side", "thread", "head"]
const VALID_SEAT_SELECTIONS = new Set<CheckoutSeatSelection>(
  Object.keys(SEAT_SELECTION_COUNTS) as CheckoutSeatSelection[]
)

const DEFAULT_PART_COLORS: CheckoutPartColors = {
  center: "#f5f5f5",
  side: "#e0e0e0",
  thread: "#cccccc",
  head: "#f5f5f5",
}

const DEFAULT_APPLIED_MATERIALS: CheckoutAppliedMaterials = {
  center: null,
  side: null,
  thread: null,
  head: null,
}

const DEFAULT_HEADREST_DECAL_SETTINGS: CheckoutHeadrestDecalSettings = {
  offsetX: 0,
  offsetY: 0,
  scale: 1,
  imageUrl: null,
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null
}

function toSafeString(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : fallback
}

function toSafePrice(value: unknown): number {
  const numeric = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(numeric)) return 0
  return Math.max(0, Math.round(numeric * 100) / 100)
}

function sanitizeVehicleInfo(value: unknown): CheckoutVehicleInfo {
  const record = asRecord(value)
  return {
    brand: toSafeString(record?.brand, "Unknown"),
    model: toSafeString(record?.model, "Unknown"),
    year: toSafeString(record?.year, "Unknown"),
  }
}

function sanitizeSeatSelection(value: unknown): CheckoutSeatSelection {
  if (isSeatSelection(value) && VALID_SEAT_SELECTIONS.has(value)) {
    return value
  }
  return "full_5"
}

function sanitizePartColors(value: unknown): CheckoutPartColors {
  const record = asRecord(value)
  const next = { ...DEFAULT_PART_COLORS }

  for (const part of CHECKOUT_PARTS) {
    const maybeColor = record?.[part]
    if (typeof maybeColor === "string" && maybeColor.trim().length > 0) {
      next[part] = maybeColor
    }
  }

  return next
}

function sanitizeAppliedMaterials(value: unknown): CheckoutAppliedMaterials {
  const record = asRecord(value)
  const next: CheckoutAppliedMaterials = { ...DEFAULT_APPLIED_MATERIALS }

  for (const part of CHECKOUT_PARTS) {
    const maybeMaterial = asRecord(record?.[part])
    if (!maybeMaterial) continue

    const id = toSafeString(maybeMaterial.id, "")
    if (!id) continue

    next[part] = {
      id,
      price: toSafePrice(maybeMaterial.price),
    }
  }

  return next
}

function sanitizeSeatPreviewImages(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value
    .filter((item): item is string => typeof item === "string")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 8)
}

function sanitizeHeadrestDecalSettings(value: unknown): CheckoutHeadrestDecalSettings {
  const record = asRecord(value)
  const offsetX =
    typeof record?.offsetX === "number" && Number.isFinite(record.offsetX) ? record.offsetX : 0
  const offsetY =
    typeof record?.offsetY === "number" && Number.isFinite(record.offsetY) ? record.offsetY : 0
  const scale =
    typeof record?.scale === "number" && Number.isFinite(record.scale) ? record.scale : 1
  const imageUrl =
    typeof record?.imageUrl === "string" && record.imageUrl.trim().length > 0
      ? record.imageUrl.trim()
      : null

  return {
    offsetX,
    offsetY,
    scale: Math.max(0.1, Math.min(3, scale)),
    imageUrl,
  }
}

function hasBrowserWindow(): boolean {
  return "window" in globalThis
}

function isValidIsoDate(value: string): boolean {
  return !Number.isNaN(Date.parse(value))
}

function trimBase64Padding(value: string): string {
  let end = value.length
  while (end > 0 && value[end - 1] === "=") {
    end -= 1
  }
  return end === value.length ? value : value.slice(0, end)
}

function toBase64Url(value: string): string {
  if (!globalThis.btoa) return ""
  const bytes = new TextEncoder().encode(value)
  let binary = ""
  for (const byte of bytes) {
    binary += String.fromCodePoint(byte)
  }
  const base64 = globalThis.btoa(binary).replaceAll("+", "-").replaceAll("/", "_")
  return trimBase64Padding(base64)
}

function fromBase64Url(value: string): string | null {
  if (!globalThis.atob) return null
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/")
  const padded =
    normalized + (normalized.length % 4 === 0 ? "" : "=".repeat(4 - (normalized.length % 4)))

  try {
    const binary = globalThis.atob(padded)
    const bytes = Uint8Array.from(binary, (char) => char.codePointAt(0) ?? 0)
    return new TextDecoder().decode(bytes)
  } catch {
    return null
  }
}

function getShareSafePartColor(part: CheckoutPart, value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return DEFAULT_PART_COLORS[part]
  if (trimmed.startsWith("data:image")) return DEFAULT_PART_COLORS[part]
  if (trimmed.startsWith("blob:")) return DEFAULT_PART_COLORS[part]
  if (trimmed.length > 240) return DEFAULT_PART_COLORS[part]
  return trimmed
}

function getShareSafeImageUrl(value: string | null): string | null {
  if (!value) return null
  const trimmed = value.trim()
  if (!trimmed) return null
  if (trimmed.startsWith("data:image")) return null
  if (trimmed.startsWith("blob:")) return null
  if (trimmed.length > 240) return null
  return trimmed
}

export function normalizeCheckoutData(value: unknown): CheckoutData | null {
  const record = asRecord(value)
  if (!record) return null

  return {
    vehicleInfo: sanitizeVehicleInfo(record.vehicleInfo),
    seatSelection: sanitizeSeatSelection(record.seatSelection),
    partColors: sanitizePartColors(record.partColors),
    totalPrice: toSafePrice(record.totalPrice),
    seatPreviewImages: sanitizeSeatPreviewImages(record.seatPreviewImages),
    appliedMaterials: sanitizeAppliedMaterials(record.appliedMaterials),
    headrestDecalSettings: sanitizeHeadrestDecalSettings(record.headrestDecalSettings),
  }
}

export function createCheckoutData(value: Partial<CheckoutData>): CheckoutData {
  return (
    normalizeCheckoutData(value) ?? {
      vehicleInfo: { brand: "Unknown", model: "Unknown", year: "Unknown" },
      seatSelection: "full_5",
      partColors: { ...DEFAULT_PART_COLORS },
      totalPrice: 0,
      seatPreviewImages: [],
      appliedMaterials: { ...DEFAULT_APPLIED_MATERIALS },
      headrestDecalSettings: { ...DEFAULT_HEADREST_DECAL_SETTINGS },
    }
  )
}

export function buildShareableCheckoutData(data: CheckoutData): CheckoutData {
  return {
    ...data,
    seatPreviewImages: [],
    partColors: {
      center: getShareSafePartColor("center", data.partColors.center),
      side: getShareSafePartColor("side", data.partColors.side),
      thread: getShareSafePartColor("thread", data.partColors.thread),
      head: getShareSafePartColor("head", data.partColors.head),
    },
    headrestDecalSettings: {
      ...data.headrestDecalSettings,
      imageUrl: getShareSafeImageUrl(data.headrestDecalSettings.imageUrl),
    },
  }
}

export function writeCheckoutDataToSessionStorage(data: CheckoutData): void {
  if (!hasBrowserWindow()) return
  globalThis.sessionStorage.setItem(CHECKOUT_STORAGE_KEY, JSON.stringify(data))
}

export function readCheckoutDataFromSessionStorage(): CheckoutData | null {
  if (!hasBrowserWindow()) return null

  const raw = globalThis.sessionStorage.getItem(CHECKOUT_STORAGE_KEY)
  if (!raw) return null

  try {
    return normalizeCheckoutData(JSON.parse(raw))
  } catch {
    return null
  }
}

export function clearCheckoutDataFromSessionStorage(): void {
  if (!hasBrowserWindow()) return
  globalThis.sessionStorage.removeItem(CHECKOUT_STORAGE_KEY)
}

export function requestConfiguratorResumeFromCheckout(): void {
  if (!hasBrowserWindow()) return
  globalThis.sessionStorage.setItem(CONFIGURATOR_RESUME_FLAG_KEY, "1")
}

export function consumeConfiguratorResumeFromCheckout(): boolean {
  if (!hasBrowserWindow()) return false
  const shouldResume = globalThis.sessionStorage.getItem(CONFIGURATOR_RESUME_FLAG_KEY) === "1"
  if (shouldResume) {
    globalThis.sessionStorage.removeItem(CONFIGURATOR_RESUME_FLAG_KEY)
  }
  return shouldResume
}

export function encodeCheckoutDataForShare(data: CheckoutData): string {
  return toBase64Url(JSON.stringify(buildShareableCheckoutData(data)))
}

export function decodeCheckoutDataFromShare(encodedValue: string): CheckoutData | null {
  try {
    const decoded = decodeURIComponent(encodedValue)
    const json = fromBase64Url(decoded)
    if (!json) return null
    return normalizeCheckoutData(JSON.parse(json))
  } catch {
    return null
  }
}

export function getCheckoutShareUrl(data: CheckoutData): string {
  const encoded = encodeCheckoutDataForShare(data)
  const base = "/checkout"

  if (!hasBrowserWindow()) {
    return `${base}?${CHECKOUT_SHARE_QUERY_PARAM}=${encodeURIComponent(encoded)}`
  }

  const url = new URL(base, globalThis.location.origin)
  url.searchParams.set(CHECKOUT_SHARE_QUERY_PARAM, encoded)
  return url.toString()
}

function normalizeSavedCheckoutDesign(value: unknown): SavedCheckoutDesign | null {
  const record = asRecord(value)
  if (!record) return null

  const data = normalizeCheckoutData(record.data)
  if (!data) return null

  const id = toSafeString(record.id, `design-${Date.now()}`)
  const savedAtRaw = toSafeString(record.savedAt, "")
  const savedAt = isValidIsoDate(savedAtRaw) ? savedAtRaw : new Date().toISOString()

  return {
    id,
    savedAt,
    data,
  }
}

export function readSavedCheckoutDesignsFromLocalStorage(): SavedCheckoutDesign[] {
  if (!hasBrowserWindow()) return []

  const current = globalThis.localStorage.getItem(SAVED_DESIGNS_STORAGE_KEY)
  if (!current) return []

  try {
    const parsed = JSON.parse(current)
    if (!Array.isArray(parsed)) return []

    return parsed
      .map((item) => normalizeSavedCheckoutDesign(item))
      .filter((item): item is SavedCheckoutDesign => item !== null)
  } catch {
    return []
  }
}

export function saveCheckoutDesignToLocalStorage(data: CheckoutData): SavedCheckoutDesign | null {
  if (!hasBrowserWindow()) return null

  const existing = readSavedCheckoutDesignsFromLocalStorage()
  const normalizedData = createCheckoutData({
    ...data,
    seatPreviewImages: [],
  })

  const next: SavedCheckoutDesign = {
    id: `design-${Date.now()}`,
    savedAt: new Date().toISOString(),
    data: normalizedData,
  }

  const updated = [next, ...existing].slice(0, 25)
  globalThis.localStorage.setItem(SAVED_DESIGNS_STORAGE_KEY, JSON.stringify(updated))
  return next
}

export function deleteSavedCheckoutDesignFromLocalStorage(id: string): SavedCheckoutDesign[] {
  if (!hasBrowserWindow()) return []

  const updated = readSavedCheckoutDesignsFromLocalStorage().filter((item) => item.id !== id)
  globalThis.localStorage.setItem(SAVED_DESIGNS_STORAGE_KEY, JSON.stringify(updated))
  return updated
}
