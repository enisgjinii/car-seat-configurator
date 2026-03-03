"use client"

import CheckIcon from "@mui/icons-material/Check"
import { Box, Collapse, Typography } from "@mui/material"

import { SeatPart } from "../seat-configurator"

export interface MaterialOption {
  id: string
  color: string
  name: string
  code: string
  price: number
}

export interface MaterialDesign {
  id: string
  name: string
  options: MaterialOption[]
}

// Leather material options grouped by design
import otomidData from "../../src/assets/otomid-data.json"

// Extract the single category we automated scraping for
const londonOptions = ((otomidData as any).Mesme["BISHT KAMOSHI / DIZAJN LONDON"] || []).map(
  (m: any) => ({
    id: m.code.toLowerCase().replaceAll(" ", ""),
    color: m.localPath, // Use the image path to load textures
    name: m.name.toUpperCase(),
    code: m.code,
    price: 0,
  })
)

export const seatDesigns: MaterialDesign[] = [
  {
    id: "london",
    name: "SUEDE TAIL / LONDON DESIGN",
    options: londonOptions,
  },
  {
    id: "milano",
    name: "MILANO SUEDE / MILANO DESIGN",
    options: [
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
    ],
  },
  {
    id: "newyork",
    name: "X-TYPE LEATHER / NEW YORK DESIGN",
    options: [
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
    ],
  },
  {
    id: "istanbul",
    name: "DOT TYPE LEATHER / ISTANBUL DESIGN",
    options: [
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
    ],
  },
  {
    id: "natural",
    name: "SMOOTH LEATHER / NATURAL DESIGN",
    options: [
      { id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 },
      { id: "tt302", color: "#bfa38f", name: "BEIGE", code: "TT 302", price: 0 },
      { id: "tt303", color: "#54565b", name: "DARK GRAY", code: "TT 303", price: 0 },
    ],
  },
  {
    id: "madrid",
    name: "EMBROIDERED LEATHER-FABRIC / MADRID DESIGN",
    options: [{ id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 }],
  },
  {
    id: "amsterdam",
    name: "EMBROIDERED LEATHER-FABRIC / AMSTERDAM DESIGN",
    options: [{ id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 }],
  },
  {
    id: "tokyo",
    name: "EMBROIDERED LEATHER-FABRIC / TOKYO DESIGN",
    options: [{ id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 }],
  },
  {
    id: "paris",
    name: "PARIS JACQUARD FABRIC / PARIS DESIGN",
    options: [{ id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 }],
  },
  {
    id: "original",
    name: "JACQUARD FABRIC / ORIGINAL DESIGN",
    options: [{ id: "tt301", color: "#1a1a1a", name: "BLACK", code: "TT 301", price: 0 }],
  },
]

// Thread color options
export const threadDesigns: MaterialDesign[] = [
  {
    id: "threads",
    name: "THREAD COLORS",
    options: [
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
    ],
  },
]

// Helper function to find a material name by color across all designs
export const getMaterialNameByColor = (color: string, isThread: boolean = false) => {
  const designs = isThread ? threadDesigns : seatDesigns
  for (const design of designs) {
    const found = design.options.find((opt) => opt.color === color)
    if (found) return found.name
  }
  return "Custom"
}

export const getMaterialByColor = (color: string, isThread: boolean = false) => {
  const designs = isThread ? threadDesigns : seatDesigns
  for (const design of designs) {
    const found = design.options.find((opt) => opt.color === color)
    if (found) return found
  }
  return null
}

interface MaterialGridProps {
  activePart: SeatPart
  partColor: string
  onSelect: (materialId: string, color: string, price: number) => void
  selectedDesignId: string | null
  onDesignSelect: (designId: string | null) => void
}

export function MaterialGrid({
  activePart,
  partColor,
  onSelect,
  selectedDesignId,
  onDesignSelect,
}: MaterialGridProps) {
  const isThreadSelected = activePart === "thread"
  const currentDesigns = isThreadSelected ? threadDesigns : seatDesigns
  const defaultSeatMaterialPrice = 35

  const getEffectivePrice = (price: number) =>
    !isThreadSelected && price === 0 ? defaultSeatMaterialPrice : price

  const renderOptionsGrid = (options: MaterialOption[]) => (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(3, 1fr)",
          sm: "repeat(3, 1fr)",
          md: "repeat(3, 1fr)",
        },
        gap: 1.5,
      }}
    >
      {options.map((material) => {
        const isSelected = partColor === material.color
        const effectivePrice = getEffectivePrice(material.price)

        return (
          <Box
            key={material.id}
            onClick={() => onSelect(material.id, material.color, effectivePrice)}
            sx={{
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 0.5,
              transition: "all 0.2s",
              "&:hover": {
                transform: "scale(1.02)",
              },
            }}
          >
            {/* Image/Color swatch */}
            <Box
              sx={{
                width: "100%",
                aspectRatio: "1/1",
                bgcolor: material.color.startsWith("/") ? "transparent" : material.color,
                backgroundImage: material.color.startsWith("/") ? `url(${material.color})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                borderRadius: 2,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: isSelected ? "3px solid" : "1px solid",
                borderColor: isSelected ? "primary.main" : "divider",
                boxShadow: isSelected ? "0 4px 12px rgba(0,0,0,0.15)" : "none",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {isSelected && (
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    bgcolor: "rgba(0,0,0,0.2)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <CheckIcon
                    sx={{
                      fontSize: 32,
                      color: "white",
                      filter: "drop-shadow(0px 2px 4px rgba(0,0,0,0.5))",
                    }}
                  />
                </Box>
              )}
            </Box>

            <Typography
              variant="caption"
              sx={{
                display: "block",
                textAlign: "center",
                fontWeight: 700,
                fontSize: 11,
                mt: 0.5,
                color: "text.primary",
                lineHeight: 1.1,
              }}
            >
              {material.name}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                display: "block",
                textAlign: "center",
                fontSize: 10,
                color: "text.secondary",
              }}
            >
              {material.code}
            </Typography>
            {effectivePrice > 0 && (
              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  textAlign: "center",
                  fontSize: 10,
                  color: "error.main",
                  fontWeight: 600,
                }}
              >
                +${effectivePrice}
              </Typography>
            )}
          </Box>
        )
      })}
    </Box>
  )

  if (isThreadSelected) {
    const threadOptions = threadDesigns[0]?.options ?? []
    return renderOptionsGrid(threadOptions)
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {currentDesigns.map((design) => {
        const isExpanded = selectedDesignId === design.id

        return (
          <Box
            key={design.id}
            sx={{
              display: "flex",
              flexDirection: "column",
              borderRadius: 1,
              overflow: "hidden",
              border: "1px solid",
              borderColor: isExpanded ? "grey.400" : "grey.300",
              bgcolor: "#ececec",
              transition: "all 0.2s ease",
            }}
          >
            <Box
              onClick={() => onDesignSelect(isExpanded ? null : design.id)}
              sx={{
                py: 2,
                px: 2,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                transition: "background-color 0.2s",
                "&:hover": { bgcolor: "#e0e0e0" },
              }}
            >
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 600,
                  fontSize: 12,
                  color: "text.primary",
                  letterSpacing: "0.5px",
                  textAlign: "center",
                  flex: 1,
                }}
              >
                {design.name}
              </Typography>
              <Typography
                component="span"
                sx={{
                  fontSize: 18,
                  lineHeight: 1,
                  color: "text.secondary",
                  transform: isExpanded ? "rotate(45deg)" : "rotate(0deg)",
                  transition: "transform 0.2s ease",
                  minWidth: 18,
                  textAlign: "center",
                }}
              >
                +
              </Typography>
            </Box>

            <Collapse
              in={isExpanded}
              timeout={260}
              easing="cubic-bezier(0.4, 0, 0.2, 1)"
              unmountOnExit
            >
              <Box
                sx={{
                  bgcolor: "background.paper",
                  px: 1.25,
                  py: 1.25,
                  borderTop: "1px solid",
                  borderColor: "divider",
                }}
              >
                {renderOptionsGrid(design.options)}
              </Box>
            </Collapse>
          </Box>
        )
      })}
    </Box>
  )
}
