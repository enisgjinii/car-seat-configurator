import otomidData from "@/src/assets/otomid-data.json"

export type MaterialCategory = "seat" | "thread"
export type MaterialPart = "center" | "side" | "head" | "thread"

export interface MaterialCatalogItem {
  id?: string
  material_key: string
  legacy_id: string
  category: MaterialCategory
  design_id: string
  design_name: string
  option_name: string
  option_code: string
  texture_value: string
  price: number
  sort_order: number
  is_active: boolean
  allowed_parts: MaterialPart[]
}

export interface MaterialOption {
  id: string
  legacyId: string
  color: string
  name: string
  code: string
  price: number
  allowedParts: MaterialPart[]
  dbId?: string
}

export interface MaterialDesign {
  id: string
  name: string
  category: MaterialCategory
  options: MaterialOption[]
}

const DEFAULT_SEAT_PARTS: MaterialPart[] = ["center", "side", "head"]
const DEFAULT_THREAD_PARTS: MaterialPart[] = ["thread"]

function createMaterialKey(designId: string, optionId: string): string {
  return `${designId}-${optionId}`.toLowerCase()
}

function createSeatItems(
  designId: string,
  designName: string,
  options: Array<{
    id: string
    color: string
    name: string
    code: string
    price: number
  }>
): MaterialCatalogItem[] {
  return options.map((option, index) => ({
    material_key: createMaterialKey(designId, option.id),
    legacy_id: option.id,
    category: "seat",
    design_id: designId,
    design_name: designName,
    option_name: option.name,
    option_code: option.code,
    texture_value: option.color,
    price: option.price,
    sort_order: index,
    is_active: true,
    allowed_parts: [...DEFAULT_SEAT_PARTS],
  }))
}

function createThreadItems(
  designId: string,
  designName: string,
  options: Array<{
    id: string
    color: string
    name: string
    code: string
    price: number
  }>
): MaterialCatalogItem[] {
  return options.map((option, index) => ({
    material_key: createMaterialKey(designId, option.id),
    legacy_id: option.id,
    category: "thread",
    design_id: designId,
    design_name: designName,
    option_name: option.name,
    option_code: option.code,
    texture_value: option.color,
    price: option.price,
    sort_order: index,
    is_active: true,
    allowed_parts: [...DEFAULT_THREAD_PARTS],
  }))
}

const londonSeed = (
  (
    otomidData as {
      Mesme?: Record<string, Array<Record<string, string>>>
    }
  ).Mesme?.["BISHT KAMOSHI / DIZAJN LONDON"] ?? []
).map((item, index) => ({
  id: `tt${300 + index}`,
  color: item.localPath,
  name: item.name.toUpperCase(),
  code: item.code,
  price: 0,
}))

const DEFAULT_SEAT_ITEMS: MaterialCatalogItem[] = [
  ...createSeatItems("london", "SUEDE TAIL / LONDON DESIGN", londonSeed),
  ...createSeatItems("milano", "MILANO SUEDE / MILANO DESIGN", [
    {
      id: "tt301",
      color: "/otomid-images/koltuk-kapak-resim-1qvcf-5f88s-aw9w4-4ojac-0a5rz.png",
      name: "MATERIAL 1",
      code: "TT 301",
      price: 0,
    },
    {
      id: "tt302",
      color: "/otomid-images/koltuk-kapak-resim-5gjfp-9xqb1-eix2e-878dm-4uuu6.png",
      name: "MATERIAL 2",
      code: "TT 302",
      price: 0,
    },
    {
      id: "tt303",
      color: "/otomid-images/koltuk-kapak-resim-knklk-o5xhz-vpw89-oe8jh-k0vw1.png",
      name: "MATERIAL 3",
      code: "TT 303",
      price: 0,
    },
    {
      id: "tt304",
      color: "/otomid-images/koltuk-kapak-resim-a9fzw-esutb-kbvjo-e03vz-ampag.png",
      name: "MATERIAL 4",
      code: "TT 304",
      price: 0,
    },
    {
      id: "tt305",
      color: "/otomid-images/koltuk-kapak-resim-a5as3-enome-j7pdt-dzwo0-9ik4k.png",
      name: "MATERIAL 5",
      code: "TT 305",
      price: 0,
    },
    {
      id: "tt306",
      color: "/otomid-images/koltuk-kapak-resim-oraij-t8ody-qtp59-shxgh-n3ky1.png",
      name: "MATERIAL 6",
      code: "TT 306",
      price: 0,
    },
  ]),
  ...createSeatItems("newyork", "X-TYPE LEATHER / NEW YORK DESIGN", [
    {
      id: "tt401",
      color: "/otomid-images/koltuk-kapak-resim-a52wo-engy0-k8hme-dqrqm-aicd6.png",
      name: "MATERIAL 1",
      code: "TT 401",
      price: 0,
    },
    {
      id: "tt402",
      color: "/otomid-images/koltuk-kapak-resim-fnx6g-j5c2t-opdu6-ien4d-e08kq.png",
      name: "MATERIAL 2",
      code: "TT 402",
      price: 0,
    },
    {
      id: "tt403",
      color: "/otomid-images/koltuk-kapak-resim-3ipx5-703ug-ck4kv-69ey2-2y0bm.png",
      name: "MATERIAL 3",
      code: "TT 403",
      price: 0,
    },
    {
      id: "tt404",
      color: "/otomid-images/koltuk-kapak-resim-lhcfm-pwpax-yjs2b-p80cj-lvmt3.png",
      name: "MATERIAL 4",
      code: "TT 404",
      price: 0,
    },
    {
      id: "tt405",
      color: "/otomid-images/koltuk-kapak-resim-pjx7b-v1c2n-wldv0-uan48-pz9kt.png",
      name: "MATERIAL 5",
      code: "TT 405",
      price: 0,
    },
    {
      id: "tt406",
      color: "/otomid-images/koltuk-kapak-resim-ya6a0-wtj5c-4ckzr-x1v7x-vmgni.png",
      name: "MATERIAL 6",
      code: "TT 406",
      price: 0,
    },
  ]),
  ...createSeatItems("istanbul", "DOT TYPE LEATHER / ISTANBUL DESIGN", [
    {
      id: "tt501",
      color: "/otomid-images/koltuk-kapak-resim-cl0ev-g4d95-loe1j-fdocs-bxasb.png",
      name: "MATERIAL 1",
      code: "TT 501",
      price: 0,
    },
    {
      id: "tt502",
      color: "/otomid-images/koltuk-kapak-resim-u035k-xih0z-32is9-qss2h-uddi1.png",
      name: "MATERIAL 2",
      code: "TT 502",
      price: 0,
    },
    {
      id: "tt503",
      color: "/otomid-images/koltuk-kapak-resim-d4m2d-hmwqp-m60p3-gya0b-chzfy.png",
      name: "MATERIAL 3",
      code: "TT 503",
      price: 0,
    },
    {
      id: "tt504",
      color: "/otomid-images/koltuk-kapak-resim-rlk4h-v3xwu-wnwr7-uc81f-pxvhw.png",
      name: "MATERIAL 4",
      code: "TT 504",
      price: 0,
    },
    {
      id: "tt505",
      color: "/otomid-images/koltuk-kapak-resim-8ycwc-cdpyn-hqrm1-bm0q9-78mdu.png",
      name: "MATERIAL 5",
      code: "TT 505",
      price: 0,
    },
    {
      id: "tt506",
      color: "/otomid-images/koltuk-kapak-resim-csysv-h99m6-muaej-gijos-c454b.png",
      name: "MATERIAL 6",
      code: "TT 506",
      price: 0,
    },
  ]),
  ...createSeatItems("natural", "SMOOTH LEATHER / NATURAL DESIGN", [
    { id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 },
    { id: "tt302", color: "#bfa38f", name: "BEIGE", code: "TT 302", price: 0 },
    { id: "tt303", color: "#54565b", name: "DARK GRAY", code: "TT 303", price: 0 },
  ]),
  ...createSeatItems("madrid", "EMBROIDERED LEATHER-FABRIC / MADRID DESIGN", [
    { id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 },
  ]),
  ...createSeatItems("amsterdam", "EMBROIDERED LEATHER-FABRIC / AMSTERDAM DESIGN", [
    { id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 },
  ]),
  ...createSeatItems("tokyo", "EMBROIDERED LEATHER-FABRIC / TOKYO DESIGN", [
    { id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 },
  ]),
  ...createSeatItems("paris", "PARIS JACQUARD FABRIC / PARIS DESIGN", [
    { id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 },
  ]),
  ...createSeatItems("original", "JACQUARD FABRIC / ORIGINAL DESIGN", [
    { id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 },
  ]),
]

const DEFAULT_THREAD_ITEMS = createThreadItems("threads", "THREAD COLORS", [
  { id: "white", color: "#ffffff", name: "WHITE", code: "T 01", price: 10 },
  { id: "black", color: "#1a1a1a", name: "BLACK", code: "T 02", price: 10 },
  { id: "red", color: "#ff0000", name: "RED", code: "T 03", price: 15 },
  { id: "lightblue", color: "#87ceeb", name: "LIGHT BLUE", code: "T 04", price: 15 },
  { id: "tan", color: "#d2b48c", name: "TAN", code: "T 05", price: 10 },
  { id: "brown", color: "#8b4513", name: "BROWN", code: "T 06", price: 10 },
  { id: "coffee", color: "#6f4e37", name: "COFFEE", code: "T 07", price: 10 },
  { id: "silver", color: "#c0c0c0", name: "SILVER", code: "T 08", price: 10 },
  { id: "charcoal", color: "#36454f", name: "CHARCOAL", code: "T 09", price: 10 },
  { id: "graphite", color: "#4b5563", name: "GRAPHITE", code: "T 10", price: 10 },
  { id: "pearl", color: "#f8f6f0", name: "PEARL", code: "T 11", price: 10 },
  { id: "cream", color: "#fffdd0", name: "CREAM", code: "T 12", price: 10 },
  { id: "ivory", color: "#fffff0", name: "IVORY", code: "T 13", price: 10 },
  { id: "beige", color: "#f5f5dc", name: "BEIGE", code: "T 14", price: 10 },
  { id: "sand", color: "#c2b280", name: "SAND", code: "T 15", price: 10 },
  { id: "camel", color: "#c19a6b", name: "CAMEL", code: "T 16", price: 10 },
  { id: "mustard", color: "#ffdb58", name: "MUSTARD", code: "T 17", price: 10 },
  { id: "gold", color: "#d4af37", name: "GOLD", code: "T 18", price: 15 },
  { id: "copper", color: "#b87333", name: "COPPER", code: "T 19", price: 15 },
  { id: "orange", color: "#ff7f00", name: "ORANGE", code: "T 20", price: 15 },
  { id: "coral", color: "#ff7f50", name: "CORAL", code: "T 21", price: 15 },
  { id: "salmon", color: "#fa8072", name: "SALMON", code: "T 22", price: 15 },
  { id: "burgundy", color: "#800020", name: "BURGUNDY", code: "T 23", price: 15 },
  { id: "wine", color: "#722f37", name: "WINE", code: "T 24", price: 15 },
  { id: "magenta", color: "#ff00ff", name: "MAGENTA", code: "T 25", price: 15 },
  { id: "fuchsia", color: "#ff4fa3", name: "FUCHSIA", code: "T 26", price: 15 },
  { id: "blush", color: "#de5d83", name: "BLUSH", code: "T 27", price: 15 },
  { id: "purple", color: "#800080", name: "PURPLE", code: "T 28", price: 15 },
  { id: "violet", color: "#8f00ff", name: "VIOLET", code: "T 29", price: 15 },
  { id: "lavender", color: "#b57edc", name: "LAVENDER", code: "T 30", price: 15 },
  { id: "navy", color: "#000080", name: "NAVY", code: "T 31", price: 10 },
  { id: "royalblue", color: "#4169e1", name: "ROYAL BLUE", code: "T 32", price: 15 },
  { id: "cobalt", color: "#0047ab", name: "COBALT", code: "T 33", price: 15 },
  { id: "teal", color: "#008080", name: "TEAL", code: "T 34", price: 10 },
  { id: "turquoise", color: "#40e0d0", name: "TURQUOISE", code: "T 35", price: 15 },
  { id: "mint", color: "#98ff98", name: "MINT", code: "T 36", price: 10 },
  { id: "olive", color: "#808000", name: "OLIVE", code: "T 37", price: 10 },
  { id: "forest", color: "#228b22", name: "FOREST GREEN", code: "T 38", price: 10 },
  { id: "emerald", color: "#50c878", name: "EMERALD", code: "T 39", price: 15 },
  { id: "lime", color: "#32cd32", name: "LIME", code: "T 40", price: 10 },
  { id: "neongreen", color: "#39ff14", name: "NEON GREEN", code: "T 41", price: 15 },
  { id: "yellow", color: "#ffff00", name: "YELLOW", code: "T 42", price: 10 },
  { id: "maroon", color: "#800000", name: "MAROON", code: "T 43", price: 10 },
  { id: "terracotta", color: "#e2725b", name: "TERRACOTTA", code: "T 44", price: 10 },
  { id: "rust", color: "#b7410e", name: "RUST", code: "T 45", price: 10 },
  { id: "chocolate", color: "#7b3f00", name: "CHOCOLATE", code: "T 46", price: 10 },
  { id: "slate", color: "#708090", name: "SLATE", code: "T 47", price: 10 },
  { id: "steelblue", color: "#4682b4", name: "STEEL BLUE", code: "T 48", price: 10 },
  { id: "skyblue", color: "#00bfff", name: "SKY BLUE", code: "T 49", price: 10 },
  { id: "denim", color: "#1560bd", name: "DENIM", code: "T 50", price: 10 },
  { id: "midnight", color: "#191970", name: "MIDNIGHT BLUE", code: "T 51", price: 10 },
  { id: "offwhite", color: "#f8f8f2", name: "OFF WHITE", code: "T 52", price: 10 },
])

export const defaultMaterialCatalogItems: MaterialCatalogItem[] = [
  ...DEFAULT_SEAT_ITEMS,
  ...DEFAULT_THREAD_ITEMS,
]

export function normalizeAllowedParts(value: unknown, category: MaterialCategory): MaterialPart[] {
  if (!Array.isArray(value)) {
    return category === "thread" ? [...DEFAULT_THREAD_PARTS] : [...DEFAULT_SEAT_PARTS]
  }

  const parts = value.filter(
    (entry): entry is MaterialPart =>
      entry === "center" || entry === "side" || entry === "head" || entry === "thread"
  )

  if (parts.length === 0) {
    return category === "thread" ? [...DEFAULT_THREAD_PARTS] : [...DEFAULT_SEAT_PARTS]
  }

  return parts
}

export function normalizeMaterialCatalogItem(value: unknown): MaterialCatalogItem {
  const record =
    typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {}
  const category = record.category === "thread" ? "thread" : "seat"

  return {
    id: typeof record.id === "string" ? record.id : undefined,
    material_key: typeof record.material_key === "string" ? record.material_key : "",
    legacy_id: typeof record.legacy_id === "string" ? record.legacy_id : "",
    category,
    design_id: typeof record.design_id === "string" ? record.design_id : "",
    design_name: typeof record.design_name === "string" ? record.design_name : "",
    option_name: typeof record.option_name === "string" ? record.option_name : "",
    option_code: typeof record.option_code === "string" ? record.option_code : "",
    texture_value: typeof record.texture_value === "string" ? record.texture_value : "",
    price: typeof record.price === "number" ? record.price : Number(record.price) || 0,
    sort_order:
      typeof record.sort_order === "number" ? record.sort_order : Number(record.sort_order) || 0,
    is_active: record.is_active !== false,
    allowed_parts: normalizeAllowedParts(record.allowed_parts, category),
  }
}

export function normalizeMaterialCatalogItems(values: unknown): MaterialCatalogItem[] {
  return Array.isArray(values) ? values.map((value) => normalizeMaterialCatalogItem(value)) : []
}

export function groupMaterialsByDesign(
  items: MaterialCatalogItem[],
  category: MaterialCategory,
  part: MaterialPart
): MaterialDesign[] {
  const grouped = new Map<string, MaterialDesign>()

  for (const item of items) {
    if (item.category !== category) continue
    if (!item.is_active) continue
    if (!item.allowed_parts.includes(part)) continue

    const existing = grouped.get(item.design_id)
    const option: MaterialOption = {
      id: item.material_key,
      legacyId: item.legacy_id,
      color: item.texture_value,
      name: item.option_name,
      code: item.option_code,
      price: item.price,
      allowedParts: item.allowed_parts,
      dbId: item.id,
    }

    if (!existing) {
      grouped.set(item.design_id, {
        id: item.design_id,
        name: item.design_name,
        category: item.category,
        options: [option],
      })
      continue
    }

    existing.options.push(option)
  }

  return [...grouped.values()]
    .map((design) => ({
      ...design,
      options: design.options.toSorted((left, right) => left.code.localeCompare(right.code)),
    }))
    .toSorted((left, right) => left.name.localeCompare(right.name))
}

export function findMaterialByColor(
  items: MaterialCatalogItem[],
  color: string,
  category: MaterialCategory
): MaterialCatalogItem | null {
  for (const item of items) {
    if (!item.is_active) continue
    if (item.category !== category) continue
    if (item.texture_value === color) return item
  }

  return null
}

export function findMaterialById(
  items: MaterialCatalogItem[],
  id: string,
  category: MaterialCategory
): MaterialCatalogItem | null {
  for (const item of items) {
    if (item.category !== category) continue
    if (item.material_key === id || item.legacy_id === id) return item
  }

  return null
}

export function summarizeAllowedParts(parts: MaterialPart[]): string {
  const labels: Record<MaterialPart, string> = {
    center: "Middle",
    side: "Side",
    head: "Headrest",
    thread: "Thread",
  }

  return parts.map((part) => labels[part]).join(", ")
}
