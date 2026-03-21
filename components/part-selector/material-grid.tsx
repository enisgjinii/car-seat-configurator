"use client"

import CheckIcon from "@mui/icons-material/Check"
import { Alert, Box, Collapse, Typography } from "@mui/material"

import { useMaterialCatalog } from "@/hooks/use-material-catalog"
import { groupMaterialsByDesign } from "@/lib/material-catalog"

import { SeatPart } from "../seat-configurator"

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
  const { items, error } = useMaterialCatalog()
  const isThreadSelected = activePart === "thread"
  const currentDesigns = groupMaterialsByDesign(
    items,
    isThreadSelected ? "thread" : "seat",
    activePart
  )
  const defaultSeatMaterialPrice = 35

  const getEffectivePrice = (price: number) =>
    !isThreadSelected && price === 0 ? defaultSeatMaterialPrice : price

  const renderOptionsGrid = (
    options: Array<{
      id: string
      color: string
      name: string
      code: string
      price: number
    }>
  ) => (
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

  if (currentDesigns.length === 0) {
    return (
      <Alert severity="info">
        No materials are enabled for this part yet. Use the admin materials page to choose where
        each texture should appear.
      </Alert>
    )
  }

  if (isThreadSelected) {
    const threadOptions = currentDesigns[0]?.options ?? []
    return renderOptionsGrid(threadOptions)
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
      {error ? (
        <Alert severity="warning" sx={{ mb: 1 }}>
          Using fallback material catalog because live materials failed to load.
        </Alert>
      ) : null}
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
