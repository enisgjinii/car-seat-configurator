"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import CheckCircleIcon from "@mui/icons-material/CheckCircle"
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar"
import EventSeatIcon from "@mui/icons-material/EventSeat"
import SearchIcon from "@mui/icons-material/Search"
import {
  Avatar,
  Box,
  Card,
  CardActionArea,
  CircularProgress,
  InputAdornment,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material"
import { AnimatePresence, motion } from "framer-motion"
import { useEffect, useMemo, useState } from "react"

import type { Step } from "./seat-configurator"

// ... imports

interface BrandSidebarProps {
  selectedBrand: string | null
  onBrandSelect: (brand: string) => void
  onModelSelect: (model: string) => void
  onYearSelect: (year: string) => void
  onConfigSelect: (config: string) => void
  activeStep: Step
  setActiveStep: (step: Step) => void
}

interface Make {
  Make_ID: number
  Make_Name: string
}

interface Model {
  Model_ID: number
  Model_Name: string
}

const steps: { id: Step; label: string }[] = [
  { id: "brand", label: "Brand" },
  { id: "model", label: "Model" },
  { id: "year", label: "Year" },
  { id: "config", label: "Config" },
]

// Priority car brands to show first
const PRIORITY_BRANDS = [
  "TOYOTA",
  "AUDI",
  "BMW",
  "MERCEDES-BENZ",
  "VOLKSWAGEN",
  "FORD",
  "HONDA",
  "HYUNDAI",
  "KIA",
  "NISSAN",
  "CHEVROLET",
  "TESLA",
  "MAZDA",
  "VOLVO",
  "PORSCHE",
  "LAND ROVER",
  "JEEP",
  "SUBARU",
  "LEXUS",
  "FERRARI",
  "LAMBORGHINI",
  "BENTLEY",
  "ASTON MARTIN",
]

// Slugify function for jsDelivr car-logos-dataset
const getLogoSlug = (name: string) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "") // remove special chars but keep hyphens
    .replace(/\s+/g, "-") // spaces to hyphens
}

// Helper to Title Case brand names
const toTitleCase = (str: string) => {
  return str.replace(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase())
}

const SEAT_CONFIGS = [
  { id: "standard", label: "Standard (2 Seats)", icon: <EventSeatIcon /> },
  { id: "double_cab", label: "Double Cab (5 Seats)", icon: <AirlineSeatReclineExtraIcon /> },
  { id: "split_bench", label: "Split Bench", icon: <EventSeatIcon /> }, // Placeholder icon
]

export function BrandSidebar({
  selectedBrand,
  onBrandSelect,
  onModelSelect,
  onYearSelect,
  onConfigSelect,
  activeStep,
  setActiveStep,
}: BrandSidebarProps) {
  const [makes, setMakes] = useState<Make[]>([])
  const [models, setModels] = useState<Model[]>([])
  const [loading, setLoading] = useState(false)
  const [search, setSearch] = useState("")
  const [failedLogos, setFailedLogos] = useState<Set<number>>(new Set())
  const stepIndex = steps.findIndex((s) => s.id === activeStep)

  // Fetch Makes
  useEffect(() => {
    const fetchMakes = async () => {
      const cacheKey = "nhtsa_makes_dynamic_v10"
      const cached = localStorage.getItem(cacheKey)
      if (cached) {
        setMakes(JSON.parse(cached))
        return
      }

      setLoading(true)
      try {
        const response = await fetch(
          "https://vpic.nhtsa.dot.gov/api/vehicles/GetMakesForVehicleType/passenger%20car?format=json"
        )
        const data = await response.json()

        if (data?.Results) {
          const uniqueIds = new Set<number>()
          const allMakes: Make[] = data.Results.map((r: any) => ({
            Make_ID: Number(r.MakeId || r.Make_ID),
            Make_Name: toTitleCase(r.MakeName || r.Make_Name || ""),
          }))
            .filter((m: Make) => {
              if (!m.Make_ID || !m.Make_Name) return false
              if (uniqueIds.has(m.Make_ID)) return false
              uniqueIds.add(m.Make_ID)

              const name = m.Make_Name.toUpperCase()
              return (
                !name.includes("TRAILER") &&
                !name.includes("EQUIPMENT") &&
                !name.includes("INCOMPLETE") &&
                !name.includes("BUS")
              )
            })
            .sort((a: Make, b: Make) => {
              const aPop = PRIORITY_BRANDS.includes(a.Make_Name.toUpperCase())
              const bPop = PRIORITY_BRANDS.includes(b.Make_Name.toUpperCase())
              if (aPop && !bPop) return -1
              if (!aPop && bPop) return 1
              return a.Make_Name.localeCompare(b.Make_Name)
            })

          setMakes(allMakes)
          localStorage.setItem(cacheKey, JSON.stringify(allMakes))
        }
      } catch (error) {
        console.error("Error fetching makes:", error)
      } finally {
        setLoading(false)
      }
    }

    if (activeStep === "brand") {
      fetchMakes()
    }
  }, [activeStep])

  // Fetch Models
  useEffect(() => {
    const fetchModels = async () => {
      if (!selectedBrand) return
      const cacheKey = `nhtsa_models_${selectedBrand}`
      const cached = localStorage.getItem(cacheKey)
      if (cached) {
        setModels(JSON.parse(cached))
        return
      }

      setLoading(true)
      try {
        const response = await fetch(
          `https://vpic.nhtsa.dot.gov/api/vehicles/getmodelsformake/${selectedBrand}?format=json`
        )
        const data = await response.json()
        if (data?.Results) {
          setModels(data.Results)
          localStorage.setItem(cacheKey, JSON.stringify(data.Results))
        }
      } catch (error) {
        console.error("Error fetching models:", error)
      } finally {
        setLoading(false)
      }
    }

    if (activeStep === "model") {
      fetchModels()
    }
  }, [selectedBrand, activeStep])

  const filteredMakes = useMemo(() => {
    return makes
      .filter((m) => {
        // Always show priority brands, even if logo failed
        if (PRIORITY_BRANDS.includes(m.Make_Name.toUpperCase().trim())) return true

        return m.Make_Name.toLowerCase().includes(search.toLowerCase())
      })
      .slice(0, 15)
  }, [makes, search, failedLogos])

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        bgcolor: "background.paper",
        pt: { xs: 7, sm: 8 },
      }}
    >
      <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
        <Tabs
          value={stepIndex > 2 ? 2 : stepIndex}
          onChange={(_, val) => setActiveStep(steps[val].id)}
          variant="fullWidth"
        >
          {steps
            .filter((s) => s.id !== "config")
            .map((step, idx) => (
              <Tab
                key={step.id}
                label={step.label}
                icon={idx < stepIndex ? <CheckCircleIcon sx={{ fontSize: 16 }} /> : undefined}
                iconPosition="start"
              />
            ))}
        </Tabs>
      </Box>

      <Box sx={{ p: 1.5, borderBottom: 1, borderColor: "divider" }}>
        <TextField
          fullWidth
          size="small"
          placeholder={`Search ${activeStep}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <Box sx={{ flex: 1, overflow: "auto", p: 2 }}>
        {loading && makes.length === 0 ? (
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
              gap: 2,
            }}
          >
            <CircularProgress size={32} />
            <Typography variant="caption">Loading database...</Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gap: 1.5,
            }}
          >
            {activeStep === "brand" &&
              filteredMakes.map((make, index) => (
                <motion.div
                  key={`${make.Make_ID}-${index}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: Math.min(index * 0.01, 0.5) }}
                >
                  <Card
                    elevation={selectedBrand === make.Make_Name ? 4 : 0}
                    sx={{
                      border: 2,
                      borderColor: selectedBrand === make.Make_Name ? "primary.main" : "divider",
                      bgcolor:
                        selectedBrand === make.Make_Name ? "primary.main" : "background.paper",
                      borderRadius: 2,
                      transition: "all 0.15s ease",
                      "&:hover": {
                        borderColor: "primary.light",
                        transform: "translateY(-2px)",
                        boxShadow: 2,
                      },
                    }}
                  >
                    <CardActionArea
                      onClick={() => {
                        onBrandSelect(make.Make_Name)
                        setSearch("")
                      }}
                      sx={{
                        p: 1,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        aspectRatio: "1 / 1",
                        minHeight: 0,
                      }}
                    >
                      <Avatar
                        src={`https://cdn.jsdelivr.net/gh/filippofilip95/car-logos-dataset@master/logos/thumb/${getLogoSlug(make.Make_Name)}.png`}
                        variant="rounded"
                        imgProps={{
                          loading: "lazy",
                          onError: () => {
                            setFailedLogos((prev) => {
                              if (prev.has(make.Make_ID)) return prev
                              const next = new Set(prev)
                              next.add(make.Make_ID)
                              return next
                            })
                          },
                        }}
                        sx={{
                          width: "80%",
                          height: "80%",
                          bgcolor: "transparent",
                          "& img": { objectFit: "contain" },
                        }}
                      >
                        {/* Fallback: Show Icon */}
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: "100%",
                            height: "100%",
                            bgcolor: "grey.100",
                            borderRadius: 1,
                          }}
                        >
                          <DirectionsCarIcon sx={{ fontSize: 32, color: "text.disabled" }} />
                        </Box>
                      </Avatar>
                    </CardActionArea>
                  </Card>
                </motion.div>
              ))}

            {activeStep === "model" &&
              models
                .filter((m) => m.Model_Name.toLowerCase().includes(search.toLowerCase()))
                .map((model) => (
                  <motion.div
                    key={model.Model_ID}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <Card variant="outlined">
                      <CardActionArea
                        onClick={() => {
                          onModelSelect(model.Model_Name)
                          setActiveStep("year")
                          setSearch("")
                        }}
                        sx={{
                          p: 1.5,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          minHeight: 50,
                        }}
                      >
                        <Typography
                          variant="caption"
                          sx={{ fontWeight: 600, textAlign: "center", fontSize: "0.7rem" }}
                        >
                          {model.Model_Name}
                        </Typography>
                      </CardActionArea>
                    </Card>
                  </motion.div>
                ))}

            {activeStep === "year" &&
              Array.from({ length: 30 }, (_, i) => new Date().getFullYear() - i).map((year) => (
                <motion.div key={year} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Card variant="outlined">
                    <CardActionArea
                      onClick={() => {
                        onYearSelect(year.toString())
                        setSearch("")
                      }}
                      sx={{
                        p: 1.5,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        minHeight: 40,
                      }}
                    >
                      <Typography variant="body2" fontWeight={600}>
                        {year}
                      </Typography>
                    </CardActionArea>
                  </Card>
                </motion.div>
              ))}

            {activeStep === "config" &&
              SEAT_CONFIGS.map((config) => (
                <motion.div key={config.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <Card variant="outlined" sx={{ height: "100%" }}>
                    <CardActionArea
                      onClick={() => onConfigSelect(config.id)}
                      sx={{
                        p: 2,
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        height: "100%",
                        gap: 1,
                      }}
                    >
                      <Box sx={{ p: 1, bgcolor: "action.hover", borderRadius: "50%" }}>
                        {config.icon}
                      </Box>
                      <Typography variant="caption" fontWeight={600} textAlign="center">
                        {config.label}
                      </Typography>
                    </CardActionArea>
                  </Card>
                </motion.div>
              ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}
