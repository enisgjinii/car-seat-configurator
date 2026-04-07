"use client"

import { Box, Chip, Typography } from "@mui/material"
import { memo } from "react"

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
  if (value.startsWith("data:image")) return "Custom"
  if (value.startsWith("blob:")) return "AI Generated"
  if (value.startsWith("/")) return "Texture"
  return value
}

export const MaterialSelections = memo(function MaterialSelections({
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
        gap: { xs: 0.7, sm: 0.85 },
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
              gap: { xs: 0.65, sm: 0.9 },
              p: { xs: 0.85, sm: 0.9 },
              borderRadius: { xs: 1.5, sm: 1.5 },
              border: "1px solid",
              borderColor: "divider",
              bgcolor: { xs: "rgba(255,255,255,0.96)", sm: "background.paper" },
              minWidth: 0,
            }}
          >
            <Box
              sx={{
                width: { xs: 34, sm: 36 },
                height: { xs: 34, sm: 36 },
                borderRadius: 1,
                flexShrink: 0,
                bgcolor: isTexture ? "action.hover" : colorCode || "action.hover",
                backgroundImage: isTexture && colorCode ? `url(${colorCode})` : "none",
                backgroundSize: "cover",
                backgroundPosition: "center",
                border: "1px solid",
                borderColor: "divider",
              }}
            />

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{
                  letterSpacing: "0.08em",
                  fontSize: { xs: "0.56rem", sm: "0.65rem" },
                  lineHeight: 1.2,
                }}
              >
                {part.label}
              </Typography>
              <Typography
                sx={{
                  mt: 0.1,
                  fontSize: { xs: "0.74rem", sm: "0.88rem" },
                  fontWeight: 800,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                  lineHeight: 1.3,
                }}
              >
                {materialName}
              </Typography>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.1 }}>
                <Chip
                  label={materialCode}
                  size="small"
                  sx={{
                    height: 16,
                    fontSize: "0.52rem",
                    bgcolor: "background.paper",
                    color: "text.secondary",
                    border: "1px solid",
                    borderColor: "divider",
                    borderRadius: 999,
                    "& .MuiChip-label": { px: 0.6 },
                  }}
                />
                {materialPrice > 0 ? (
                  <Chip
                    label={`+$${materialPrice}`}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{
                      height: 16,
                      fontSize: "0.52rem",
                      borderRadius: 999,
                      "& .MuiChip-label": { px: 0.6 },
                    }}
                  />
                ) : null}
              </Box>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
})
