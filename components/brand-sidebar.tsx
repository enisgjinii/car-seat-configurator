"use client"

import { motion } from "framer-motion"
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Card,
  CardActionArea,
  Avatar,
} from "@mui/material"
import CheckCircleIcon from "@mui/icons-material/CheckCircle"
import type { Step } from "./seat-configurator"

interface BrandSidebarProps {
  selectedBrand: string | null
  onBrandSelect: (brand: string) => void
  activeStep: Step
  setActiveStep: (step: Step) => void
}

const carBrands = [
  { id: "alfa-romeo", name: "Alfa Romeo", logo: "/alfa-romeo-car-logo.jpg" },
  { id: "audi", name: "Audi", logo: "/audi-car-logo-rings.jpg" },
  { id: "bmw", name: "BMW", logo: "/bmw-car-logo-blue-white.jpg" },
  { id: "buick", name: "Buick", logo: "/buick-car-logo.jpg" },
  { id: "chery", name: "Chery", logo: "/chery-car-logo.jpg" },
  { id: "chevrolet", name: "Chevrolet", logo: "/chevrolet-car-logo-bowtie.jpg" },
  { id: "citroen", name: "Citroën", logo: "/citroen-car-logo.jpg" },
  { id: "cupra", name: "Cupra", logo: "/cupra-car-logo.jpg" },
  { id: "dacia", name: "Dacia", logo: "/dacia-car-logo.jpg" },
  { id: "daewoo", name: "Daewoo", logo: "/daewoo-car-logo.jpg" },
  { id: "daf", name: "DAF", logo: "/daf-trucks-logo.jpg" },
  { id: "daihatsu", name: "Daihatsu", logo: "/daihatsu-car-logo.jpg" },
  { id: "dfm", name: "DFM", logo: "/dfm-dongfeng-car-logo.jpg" },
  { id: "dodge", name: "Dodge", logo: "/dodge-car-logo-red.jpg" },
  { id: "ds", name: "DS", logo: "/ds-automobiles-car-logo.jpg" },
  { id: "fiat", name: "Fiat", logo: "/placeholder.svg?height=40&width=40" },
  { id: "ford", name: "Ford", logo: "/placeholder.svg?height=40&width=40" },
  { id: "honda", name: "Honda", logo: "/placeholder.svg?height=40&width=40" },
  { id: "hyundai", name: "Hyundai", logo: "/placeholder.svg?height=40&width=40" },
  { id: "jeep", name: "Jeep", logo: "/placeholder.svg?height=40&width=40" },
  { id: "kia", name: "Kia", logo: "/placeholder.svg?height=40&width=40" },
  { id: "land-rover", name: "Land Rover", logo: "/placeholder.svg?height=40&width=40" },
  { id: "mazda", name: "Mazda", logo: "/placeholder.svg?height=40&width=40" },
  { id: "mercedes", name: "Mercedes", logo: "/placeholder.svg?height=40&width=40" },
  { id: "nissan", name: "Nissan", logo: "/placeholder.svg?height=40&width=40" },
  { id: "opel", name: "Opel", logo: "/placeholder.svg?height=40&width=40" },
  { id: "peugeot", name: "Peugeot", logo: "/placeholder.svg?height=40&width=40" },
  { id: "porsche", name: "Porsche", logo: "/placeholder.svg?height=40&width=40" },
  { id: "renault", name: "Renault", logo: "/placeholder.svg?height=40&width=40" },
  { id: "seat", name: "SEAT", logo: "/placeholder.svg?height=40&width=40" },
  { id: "skoda", name: "Skoda", logo: "/placeholder.svg?height=40&width=40" },
  { id: "subaru", name: "Subaru", logo: "/placeholder.svg?height=40&width=40" },
  { id: "suzuki", name: "Suzuki", logo: "/placeholder.svg?height=40&width=40" },
  { id: "tesla", name: "Tesla", logo: "/placeholder.svg?height=40&width=40" },
  { id: "toyota", name: "Toyota", logo: "/placeholder.svg?height=40&width=40" },
  { id: "volkswagen", name: "Volkswagen", logo: "/placeholder.svg?height=40&width=40" },
  { id: "volvo", name: "Volvo", logo: "/placeholder.svg?height=40&width=40" },
]

const steps: { id: Step; label: string }[] = [
  { id: "brand", label: "Brand" },
  { id: "model", label: "Model" },
  { id: "year", label: "Year" },
]

export function BrandSidebar({ selectedBrand, onBrandSelect, activeStep, setActiveStep }: BrandSidebarProps) {
  const stepIndex = steps.findIndex((s) => s.id === activeStep)

  return (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", overflow: "hidden", bgcolor: "background.paper" }}>
      {/* Navigation Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={stepIndex}
          onChange={(_, val) => setActiveStep(steps[val].id)}
          variant="fullWidth"
          sx={{
            minHeight: 48,
            "& .MuiTab-root": {
              minHeight: 48,
              fontWeight: 500,
              fontSize: "0.875rem",
            },
          }}
        >
          {steps.map((step, idx) => (
            <Tab
              key={step.id}
              icon={idx < stepIndex ? <CheckCircleIcon sx={{ fontSize: 16 }} /> : undefined}
              iconPosition="start"
              label={step.label}
              sx={{ gap: 0.5 }}
            />
          ))}
        </Tabs>
      </Box>

      {/* Section Header */}
      <Box sx={{ px: 2, py: 1.5, borderBottom: 1, borderColor: "divider" }}>
        <Typography variant="caption" color="text.secondary" fontWeight={500}>
          SELECT VEHICLE BRAND
        </Typography>
      </Box>

      {/* Brand Grid */}
      <Box sx={{ flex: 1, overflow: "auto", p: 1.5 }}>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 1,
          }}
        >
          {carBrands.map((brand, index) => (
            <motion.div
              key={brand.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.015 }}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <Card
                elevation={selectedBrand === brand.id ? 3 : 0}
                sx={{
                  border: 1,
                  borderColor: selectedBrand === brand.id ? "primary.main" : "divider",
                  bgcolor: selectedBrand === brand.id ? "primary.main" : "background.paper",
                  transition: "all 0.15s ease",
                  "&:hover": {
                    borderColor: selectedBrand === brand.id ? "primary.main" : "primary.light",
                  },
                }}
              >
                <CardActionArea
                  onClick={() => onBrandSelect(brand.id)}
                  sx={{ 
                    p: 1, 
                    display: "flex", 
                    flexDirection: "column", 
                    alignItems: "center",
                    minHeight: 70,
                  }}
                >
                  <Avatar
                    src={brand.logo}
                    alt={brand.name}
                    variant="rounded"
                    sx={{ 
                      width: 36, 
                      height: 36, 
                      mb: 0.5, 
                      bgcolor: selectedBrand === brand.id ? "rgba(255,255,255,0.2)" : "grey.100",
                    }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 500,
                      textAlign: "center",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                      width: "100%",
                      fontSize: "0.7rem",
                      color: selectedBrand === brand.id ? "primary.contrastText" : "text.primary",
                    }}
                  >
                    {brand.name}
                  </Typography>
                </CardActionArea>
              </Card>
            </motion.div>
          ))}
        </Box>
      </Box>
    </Box>
  )
}
