"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import CheckIcon from "@mui/icons-material/Check"
import EventSeatIcon from "@mui/icons-material/EventSeat"
import {
  Autocomplete,
  Box,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  FormGroup,
  TextField,
  Typography,
} from "@mui/material"
import { motion } from "framer-motion"
import { useEffect, useState } from "react"

import type { Step } from "./seat-configurator"

// ... imports

interface BrandSidebarProps {
  selectedBrand: string | null
  selectedModel: string | null
  onBrandSelect: (brand: string) => void
  onModelSelect: (model: string) => void
  onYearSelect: (year: string) => void
  onConfigSelect: (config: string, price: number) => void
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
const PRIORITY_BRANDS = new Set([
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
])

// Slugify function for jsDelivr car-logos-dataset
const getLogoSlug = (name: string) => {
  return name
    .toLowerCase()
    .trim()
    .replaceAll(/[^a-z0-9\s-]/g, "") // remove special chars but keep hyphens
    .replaceAll(/\s+/g, "-") // spaces to hyphens
}

// Helper to Title Case brand names
const toTitleCase = (str: string) => {
  return str.replaceAll(/\w\S*/g, (txt) => txt.charAt(0).toUpperCase() + txt.slice(1).toLowerCase())
}

const LAYOUT_OPTIONS = [
  { id: "standard", label: "Standard (5 Seats)", icon: <AirlineSeatReclineExtraIcon /> },
  { id: "single_cab", label: "Single Cab (2 Seats)", icon: <EventSeatIcon /> },
]

const SEAT_PIECES = [
  { id: "driver", label: "Driver's Seat", price: 250 },
  { id: "passenger", label: "Passenger Seat", price: 250 },
  { id: "rear", label: "Rear Seats", price: 250 },
]

export function BrandSidebar({
  selectedBrand,
  selectedModel,
  onBrandSelect,
  onModelSelect,
  onYearSelect,
  onConfigSelect,
  activeStep,
  setActiveStep,
}: BrandSidebarProps) {
  const [makes, setMakes] = useState<Make[]>([])
  const [models, setModels] = useState<Model[]>([])
  const [loadingMakes, setLoadingMakes] = useState(false)
  const [loadingModels, setLoadingModels] = useState(false)

  // New State for Rev 2b
  const [selectedLayout, setSelectedLayout] = useState<string | null>(null)
  const [selectedPieces, setSelectedPieces] = useState<Set<string>>(
    new Set(["driver", "passenger", "rear"])
  )

  const handleLayoutSelect = (layoutId: string) => {
    setSelectedLayout(layoutId)
    // Reset pieces based on layout if needed, for now default to all
    if (layoutId === "single_cab") {
      setSelectedPieces(new Set(["driver", "passenger"]))
    } else {
      setSelectedPieces(new Set(["driver", "passenger", "rear"]))
    }
  }

  const togglePiece = (pieceId: string) => {
    const newSet = new Set(selectedPieces)
    if (newSet.has(pieceId)) {
      newSet.delete(pieceId)
    } else {
      newSet.add(pieceId)
    }
    setSelectedPieces(newSet)
  }

  const handleStartDesigning = () => {
    if (!selectedLayout) return

    // Calculate price
    let totalPrice = 0
    for (const p of SEAT_PIECES) {
      if (selectedPieces.has(p.id)) totalPrice += p.price
    }

    // If single cab, ensure rear is excluded effectively (though the UI should handle it)

    onConfigSelect(selectedLayout, totalPrice)
  }
  useEffect(() => {
    const fetchMakes = async () => {
      const cacheKey = "nhtsa_makes_dynamic_v11"
      const cached = localStorage.getItem(cacheKey)
      if (cached) {
        setMakes(JSON.parse(cached))
        return
      }

      setLoadingMakes(true)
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

            // @ts-ignore
            // eslint-disable-next-line
            .sort((a: Make, b: Make) => {
              const aPop = PRIORITY_BRANDS.has(a.Make_Name.toUpperCase())
              const bPop = PRIORITY_BRANDS.has(b.Make_Name.toUpperCase())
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
        setLoadingMakes(false)
      }
    }

    fetchMakes()
  }, []) // Fetch once on mount

  // Fetch Models when brand changes
  useEffect(() => {
    const fetchModels = async () => {
      if (!selectedBrand) {
        setModels([])
        return
      }
      const cacheKey = `nhtsa_models_${selectedBrand}_v2`
      const cached = localStorage.getItem(cacheKey)
      if (cached) {
        setModels(JSON.parse(cached))
        return
      }

      setLoadingModels(true)
      try {
        const response = await fetch(
          `https://vpic.nhtsa.dot.gov/api/vehicles/getmodelsformake/${selectedBrand}?format=json`
        )
        const data = await response.json()
        if (data?.Results) {
          // De-duplicate models
          const uniqueModels = new Map<string, Model>()
          for (const m of data.Results) {
            const name = toTitleCase(m.Model_Name || "")
            if (!uniqueModels.has(name)) {
              uniqueModels.set(name, {
                Model_ID: m.Model_ID,
                Model_Name: name,
              })
            }
          }

          // eslint-disable-next-line
          const sortedModels = [...uniqueModels.values()].sort((a: Model, b: Model) =>
            a.Model_Name.localeCompare(b.Model_Name)
          )

          setModels(sortedModels)
          localStorage.setItem(cacheKey, JSON.stringify(sortedModels))
        }
      } catch (error) {
        console.error("Error fetching models:", error)
      } finally {
        setLoadingModels(false)
      }
    }

    fetchModels()
  }, [selectedBrand])

  return (
    <Box
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
        p: 3,
        gap: 4,
      }}
    >
      <Box>
        <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
          Select your vehicle
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Choose your vehicle details to see available configurations.
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
        {/* MAKE SELECTION */}
        <Autocomplete
          options={makes}
          getOptionLabel={(option) => option.Make_Name}
          disabled={loadingMakes}
          value={makes.find((m) => m.Make_Name === selectedBrand) || null}
          onChange={(_, newValue) => {
            if (newValue) {
              onBrandSelect(newValue.Make_Name)
            }
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Make"
              placeholder="Select Make"
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loadingMakes ? <CircularProgress color="inherit" size={20} /> : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
        />

        {/* MODEL SELECTION */}
        <Autocomplete
          options={models}
          getOptionLabel={(option) => option.Model_Name}
          disabled={!selectedBrand || loadingModels}
          value={models.find((m) => m.Model_Name === selectedModel) || null} // selectedModel prop needed? handled by parent?
          // The parent passes selectedBrand etc, but this component doesn't receive selectedModel value prop correctly according to interface?
          // Wait, the interface has selectedBrand, onBrandSelect... it relies on parent state.
          // But I need to check if the parent passes 'selectedModel' prop. Yes it does.
          // Wait, 'selectedModel' in props is string | null.
          onChange={(_, newValue) => {
            if (newValue) {
              onModelSelect(newValue.Model_Name)
              setActiveStep("year")
            }
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Model"
              placeholder="Select Model"
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loadingModels ? <CircularProgress color="inherit" size={20} /> : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
        />

        {/* YEAR SELECTION */}
        <Autocomplete
          options={Array.from({ length: 30 }, (_, i) => (new Date().getFullYear() - i).toString())}
          disabled={!selectedModel} // Only enable if model is selected. Wait, 'selectedModel' isn't passed as prop in interface?
          // Checking interface...
          // interface BrandSidebarProps {
          //   selectedBrand: string | null
          //   onBrandSelect: (brand: string) => void
          //   onModelSelect: (model: string) => void
          //   onYearSelect: (year: string) => void
          //   ...
          // }
          // It doesn't pass selectedModel or selectedYear values?
          // Ah, I need to check the interface in the file I just read.
          // It has 'selectedBrand', 'onModelSelect' etc. but it DOES NOT have 'selectedModel' or 'selectedYear' as values passed in.
          // I should update the interface as well if I want them controlled.
          // OR I can use the parent's generic way if it had one.
          // The previous code used 'activeStep' to show different views.
          // Now I want them stacked. I need the values.
          // Let's assume for now I will rely on local state or I must update interface.
          // Ideally I should update Props to include these values.

          onChange={(_, newValue) => {
            if (newValue) {
              onYearSelect(newValue)
            }
          }}
          renderInput={(params) => <TextField {...params} label="Year" placeholder="Select Year" />}
        />
      </Box>

      {/* CONFIG SELECTION */}
      {/* Show only when step is config (which implies year selected) */}
      {activeStep === "config" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Typography variant="h6" sx={{ mb: 2, mt: 2 }}>
            Select Seat Configuration
          </Typography>

          {/* Step 1: Layout Selection */}
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
            1. Choose your vehicle&apos;s layout
          </Typography>
          <Box sx={{ display: "grid", gap: 2, mb: 4 }}>
            {LAYOUT_OPTIONS.map((layout) => (
              <Card
                key={layout.id}
                variant="outlined"
                sx={{
                  cursor: "pointer",
                  borderColor: selectedLayout === layout.id ? "primary.main" : "divider",
                  bgcolor: selectedLayout === layout.id ? "action.selected" : "background.paper",
                  "&:hover": { borderColor: "primary.main", bgcolor: "action.hover" },
                }}
                onClick={() => handleLayoutSelect(layout.id)}
              >
                <Box sx={{ p: 2, display: "flex", alignItems: "center", gap: 2 }}>
                  <Box
                    sx={{
                      p: 1,
                      bgcolor: selectedLayout === layout.id ? "primary.main" : "primary.light",
                      color: selectedLayout === layout.id ? "primary.contrastText" : "primary.main",
                      borderRadius: "50%",
                      display: "flex",
                    }}
                  >
                    {layout.id === selectedLayout ? <CheckIcon /> : layout.icon}
                  </Box>
                  <Typography fontWeight={600}>{layout.label}</Typography>
                </Box>
              </Card>
            ))}
          </Box>

          {/* Step 2: Piece Selection (Conditional) */}
          {selectedLayout && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
            >
              <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1.5 }}>
                2. Unselect any seats you do not wish to purchase
              </Typography>

              <FormGroup sx={{ mb: 3, pl: 1 }}>
                {SEAT_PIECES.map((piece) => {
                  // Hide Rear option if Single Cab
                  if (selectedLayout === "single_cab" && piece.id === "rear") return null

                  return (
                    <FormControlLabel
                      key={piece.id}
                      control={
                        <Checkbox
                          checked={selectedPieces.has(piece.id)}
                          onChange={() => togglePiece(piece.id)}
                        />
                      }
                      label={
                        <Box
                          sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            width: "100%",
                            gap: 1,
                          }}
                        >
                          <Typography variant="body2">{piece.label}</Typography>
                          {/* <Typography variant="caption" color="text.secondary">+${piece.price}</Typography> */}
                        </Box>
                      }
                      sx={{
                        "& .MuiFormControlLabel-label": { flex: 1 },
                        mb: 1,
                      }}
                    />
                  )
                })}
              </FormGroup>

              <Button
                variant="contained"
                fullWidth
                size="large"
                onClick={handleStartDesigning}
                disabled={selectedPieces.size === 0}
                sx={{
                  py: 1.5,
                  fontWeight: 700,
                  borderRadius: 2,
                  textTransform: "none",
                  fontSize: "1rem",
                }}
              >
                Start Designing
              </Button>
            </motion.div>
          )}
        </motion.div>
      )}
    </Box>
  )
}
