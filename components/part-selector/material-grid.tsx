"use client"

import CheckIcon from "@mui/icons-material/Check"
import { Box, Typography } from "@mui/material"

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
  onDesignSelect: (designId: string) => void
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

  // 1. If no design is selected, show the DESIGN LIST
  if (!selectedDesignId) {
    return (
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        {currentDesigns.map((design) => (
          <Box
            key={design.id}
            onClick={() => {
              onDesignSelect(design.id)

              const firstOption = design.options[0]
              if (!firstOption) return

              onSelect(firstOption.id, firstOption.color, getEffectivePrice(firstOption.price))
            }}
            sx={{
              bgcolor: "#ececec",
              borderRadius: 1,
              py: 2,
              px: 2,
              cursor: "pointer",
              textAlign: "center",
              transition: "background-color 0.2s",
              "&:hover": {
                bgcolor: "#e0e0e0",
              },
            }}
          >
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 600,
                fontSize: 12,
                color: "text.primary",
                letterSpacing: "0.5px",
              }}
            >
              {design.name}
            </Typography>
          </Box>
        ))}
      </Box>
    )
  }

  // 2. If a design is selected, show the COLOR GRID for that design
  const selectedDesign = currentDesigns.find((d) => d.id === selectedDesignId)

  if (!selectedDesign) return null

  return (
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
      {selectedDesign.options.map((material) => {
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
            {/* Material name */}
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
            {/* Material code */}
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
            {/* Price badge */}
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
}
