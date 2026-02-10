"use client"

import CheckIcon from "@mui/icons-material/Check"
import { Box, Card, Typography } from "@mui/material"

import { SeatPart } from "../seat-configurator"

// Leather material options
export const leatherMaterials = [
  { id: "white-leather", color: "#ffffff", name: "White Leather", price: 0 },
  { id: "cream-leather", color: "#f5f5dc", name: "Cream Leather", price: 0 },
  { id: "beige-leather", color: "#d4c4a8", name: "Beige Leather", price: 0 },
  { id: "lightgray-leather", color: "#c0c0c0", name: "Light Gray Leather", price: 0 },
  { id: "gray-leather", color: "#808080", name: "Gray Leather", price: 0 },
  { id: "charcoal-leather", color: "#36454f", name: "Charcoal Leather", price: 25 },
  { id: "black-leather", color: "#1a1a1a", name: "Black Leather", price: 0 },
  { id: "brown-leather", color: "#8b4513", name: "Brown Leather", price: 25 },
  { id: "tan-leather", color: "#d2b48c", name: "Tan Leather", price: 15 },
  { id: "burgundy-leather", color: "#800020", name: "Burgundy Leather", price: 50 },
  { id: "red-leather", color: "#8b0000", name: "Red Leather", price: 50 },
  { id: "navy-leather", color: "#1e3a5f", name: "Navy Blue Leather", price: 35 },
  { id: "orange-leather", color: "#ff8c00", name: "Orange Leather", price: 75 },
  { id: "green-leather", color: "#2e8b57", name: "Forest Green Leather", price: 50 },
  { id: "teal-leather", color: "#008080", name: "Teal Leather", price: 50 },
  { id: "indigo-leather", color: "#4b0082", name: "Indigo Leather", price: 75 },
]

// Thread color options
export const threadColors = [
  { id: "white", color: "#ffffff", name: "White Thread", price: 0 },
  { id: "ivory", color: "#fffff0", name: "Ivory Thread", price: 0 },
  { id: "black", color: "#1a1a1a", name: "Black Thread", price: 0 },
  { id: "red", color: "#ff0000", name: "Red Thread", price: 15 },
  { id: "lightblue", color: "#87ceeb", name: "Light Blue Thread", price: 15 },
  { id: "tan", color: "#d2b48c", name: "Tan Thread", price: 10 },
  { id: "brown", color: "#8b4513", name: "Brown Thread", price: 10 },
  { id: "coffee", color: "#6f4e37", name: "Coffee Thread", price: 10 },
]

interface MaterialGridProps {
  activePart: SeatPart
  selectedMaterial: string | null
  partColor: string
  onSelect: (materialId: string, color: string, price: number) => void
}

export function MaterialGrid({
  activePart,
  selectedMaterial,
  partColor,
  onSelect,
}: MaterialGridProps) {
  const isThreadSelected = activePart === "thread"
  const currentMaterials = isThreadSelected ? threadColors : leatherMaterials

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "repeat(3, 1fr)",
          sm: "repeat(3, 1fr)",
          md: "repeat(2, 1fr)",
        },
        gap: 1.5,
      }}
    >
      {currentMaterials.map((material) => {
        const isSelected = selectedMaterial === material.id || partColor === material.color

        return (
          <Card
            key={material.id}
            variant="outlined"
            onClick={() => onSelect(material.id, material.color, material.price)}
            sx={{
              cursor: "pointer",
              borderColor: isSelected ? "primary.main" : "divider",
              borderWidth: isSelected ? 2 : 1,
              transition: "all 0.2s",
              "&:hover": {
                borderColor: "primary.light",
                transform: "scale(1.02)",
              },
            }}
          >
            <Box sx={{ p: 1 }}>
              {/* Color swatch */}
              <Box
                sx={{
                  width: "100%",
                  aspectRatio: "1/1",
                  bgcolor: material.color,
                  borderRadius: 1,
                  mb: 1,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: 1,
                  borderColor: "divider",
                }}
              >
                {isSelected && (
                  <CheckIcon
                    sx={{
                      fontSize: 28,
                      color:
                        material.color === "#1a1a1a" ||
                        material.color === "#36454f" ||
                        material.color === "#800020" ||
                        material.color === "#8b0000" ||
                        material.color === "#1e3a5f" ||
                        material.color === "#4b0082" ||
                        material.color === "#6f4e37" ||
                        material.color === "#8b4513"
                          ? "white"
                          : "black",
                    }}
                  />
                )}
              </Box>
              {/* Material name */}
              <Typography
                variant="caption"
                sx={{
                  display: "block",
                  textAlign: "center",
                  fontWeight: isSelected ? 600 : 400,
                  fontSize: { xs: 9, md: 11 },
                  color: isSelected ? "primary.main" : "text.primary",
                }}
              >
                {material.name}
              </Typography>
              {/* Price badge */}
              {material.price > 0 && (
                <Typography
                  variant="caption"
                  sx={{
                    display: "block",
                    textAlign: "center",
                    fontSize: { xs: 8, md: 10 },
                    color: "text.secondary",
                  }}
                >
                  +${material.price}
                </Typography>
              )}
            </Box>
          </Card>
        )
      })}
    </Box>
  )
}
