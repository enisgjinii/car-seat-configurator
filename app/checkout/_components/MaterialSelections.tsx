"use client"

import { Box, Chip, Typography } from "@mui/material"

import { useMaterialCatalog } from "@/hooks/use-material-catalog"
import { findMaterialByColor, findMaterialById } from "@/lib/material-catalog"

import { formatMaterialName } from "./types"

interface MaterialSelectionsProps {
  partColors: Record<string, string>
  appliedMaterials?: Record<string, { id: string; price: number } | null> | null
  seatPreviewImages?: string[]
}

const PARTS = [
  { id: "center", label: "Middle" },
  { id: "side", label: "Side" },
  { id: "thread", label: "Thread" },
  { id: "head", label: "Headrest" },
] as const

function isTextureSource(value?: string): boolean {
  if (!value) return false
  return (
    value.startsWith("/") ||
    value.startsWith("data:image") ||
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://")
  )
}

function getValueLabel(value: string): string {
  if (!value) return "-"
  if (value.startsWith("#")) return value.toUpperCase()
  if (value.startsWith("data:image")) return "Uploaded"
  if (value.startsWith("blob:")) return "Generated"
  if (value.startsWith("/")) return "Texture"
  return value
}

export function MaterialSelections({
  partColors,
  appliedMaterials,
  seatPreviewImages,
}: MaterialSelectionsProps) {
  const { items } = useMaterialCatalog()
  const hasSeatPreviewImages = Boolean(seatPreviewImages?.length)

  return (
    <Box
      data-has-preview-images={hasSeatPreviewImages}
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
        gap: 0.85,
      }}
    >
      {PARTS.map((part) => {
        const isThread = part.id === "thread"
        const category = isThread ? "thread" : "seat"
        const materialInfo = appliedMaterials?.[part.id]
        const colorCode = partColors?.[part.id]
        const fromColor = colorCode ? findMaterialByColor(items, colorCode, category) : null
        const fromId = materialInfo?.id ? findMaterialById(items, materialInfo.id, category) : null

        const materialName =
          fromColor?.option_name ||
          fromId?.option_name ||
          (materialInfo?.id ? formatMaterialName(materialInfo.id) : "Standard")

        const materialCode =
          fromColor?.option_code || fromId?.option_code || materialInfo?.id?.toUpperCase() || "-"

        const materialPrice = materialInfo?.price ?? fromColor?.price ?? fromId?.price ?? 0
        const isTexture = isTextureSource(colorCode)
        const valueLabel = getValueLabel(colorCode || "")

        return (
          <Box
            key={part.id}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.9,
              p: 0.9,
              borderRadius: 2.5,
              border: "1px solid rgba(33, 28, 20, 0.08)",
              bgcolor: "#fcfaf7",
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                flexShrink: 0,
                bgcolor: isTexture ? "#dfd8cc" : colorCode || "#dfd8cc",
                backgroundImage: isTexture && colorCode ? `url(${colorCode})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                border: "1px solid rgba(33, 28, 20, 0.08)",
              }}
            />

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                sx={{
                  fontSize: "0.64rem",
                  letterSpacing: "0.14em",
                  color: "#9b917f",
                  textTransform: "uppercase",
                  fontWeight: 800,
                }}
              >
                {part.label}
              </Typography>
              <Typography
                sx={{
                  mt: 0.15,
                  fontSize: "0.88rem",
                  color: "#211d18",
                  fontWeight: 800,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {materialName}
              </Typography>
              <Typography
                sx={{
                  fontSize: "0.72rem",
                  color: "#8c8273",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {valueLabel}
              </Typography>
            </Box>

            <Box
              sx={{ display: "flex", flexDirection: "column", gap: 0.45, alignItems: "flex-end" }}
            >
              <Chip
                label={materialCode}
                size="small"
                sx={{
                  height: 20,
                  fontSize: "0.58rem",
                  bgcolor: "#efe9de",
                  color: "#6b5f4d",
                  borderRadius: 999,
                }}
              />
              {materialPrice > 0 ? (
                <Chip
                  label={`+${materialPrice}$`}
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.58rem",
                    bgcolor: "#fff0ee",
                    color: "#c24a2d",
                    borderRadius: 999,
                  }}
                />
              ) : null}
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}
