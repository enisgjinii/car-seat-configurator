"use client"
// cspell:words SORENTO TIGUAN ALLSPACE WAGONEER frameloop

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import CheckIcon from "@mui/icons-material/Check"
import EventSeatIcon from "@mui/icons-material/EventSeat"
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { Clone, useGLTF } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { motion } from "framer-motion"
import { Suspense, useEffect, useState } from "react"

import { useSecureModelUrl } from "@/hooks/use-secure-model-url"

import type { Step } from "./seat-configurator"

// ... imports

interface BrandSidebarProps {
  selectedBrand: string | null
  selectedModel: string | null
  selectedYear: string | null
  onBrandSelect: (brand: string) => void
  onModelSelect: (model: string) => void
  onYearSelect: (year: string) => void
  onConfigSelect: (config: string, price: number) => void
  activeStep: Step
  setActiveStep: (step: Step) => void
  onBack?: () => void
  onClose?: () => void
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

// Seat selection options - mutually exclusive buttons
type SeatSelection = "driver_only" | "driver_passenger" | "full_5" | "full_7"

interface SeatOption {
  id: SeatSelection
  label: string
  description: string
  icon: React.ReactNode
  seats: string[]
  requiresSevenSeater?: boolean
}

const SEAT_OPTIONS: SeatOption[] = [
  {
    id: "driver_only",
    label: "Driver Seat Only",
    description: "Just the driver's seat",
    icon: <EventSeatIcon />,
    seats: ["driver"],
  },
  {
    id: "driver_passenger",
    label: "Driver + Passenger",
    description: "Front row seats",
    icon: <AirlineSeatReclineExtraIcon />,
    seats: ["driver", "passenger"],
  },
  {
    id: "full_5",
    label: "Full Set (5 Seats)",
    description: "All seats - standard vehicle",
    icon: <AirlineSeatReclineExtraIcon />,
    seats: ["driver", "passenger", "rear"],
  },
  {
    id: "full_7",
    label: "Full Set (7 Seats)",
    description: "All seats - 7-seater vehicle",
    icon: <AirlineSeatReclineExtraIcon />,
    seats: ["driver", "passenger", "rear", "third_row"],
    requiresSevenSeater: true,
  },
]

// Hardcoded seat count mapping for specific models
// Key format: "BRAND_MODEL" (normalized to uppercase with underscores)
const SEVEN_SEATER_MODELS = new Set([
  // Audi
  "AUDI_Q7",
  "AUDI_Q8",
  // BMW
  "BMW_X7",
  "BMW_X5",
  // Mercedes
  "MERCEDES-BENZ_GLS",
  "MERCEDES-BENZ_GLE",
  "MERCEDES-BENZ_V-CLASS",
  // Toyota
  "TOYOTA_HIGHLANDER",
  "TOYOTA_LAND CRUISER",
  "TOYOTA_SIENNA",
  "TOYOTA_SEQUOIA",
  // Honda
  "HONDA_PILOT",
  "HONDA_ODYSSEY",
  // Ford
  "FORD_EXPEDITION",
  "FORD_EXPLORER",
  // Chevrolet
  "CHEVROLET_SUBURBAN",
  "CHEVROLET_TAHOE",
  "CHEVROLET_TRAVERSE",
  // Hyundai
  "HYUNDAI_PALISADE",
  "HYUNDAI_SANTA FE",
  // Kia
  "KIA_TELLURIDE",
  "KIA_SORENTO",
  "KIA_CARNIVAL",
  // Volkswagen
  "VOLKSWAGEN_ATLAS",
  "VOLKSWAGEN_TIGUAN ALLSPACE",
  // Volvo
  "VOLVO_XC90",
  // Land Rover
  "LAND ROVER_DISCOVERY",
  "LAND ROVER_DEFENDER 130",
  // Tesla
  "TESLA_MODEL X",
  "TESLA_MODEL Y",
  // Mazda
  "MAZDA_CX-9",
  // Nissan
  "NISSAN_PATHFINDER",
  "NISSAN_ARMADA",
  // Jeep
  "JEEP_GRAND CHEROKEE L",
  "JEEP_WAGONEER",
  // Subaru
  "SUBARU_ASCENT",
])

const getModelKey = (brand: string, model: string): string => {
  return `${brand.toUpperCase()}_${model.toUpperCase()}`
}

const isSevenSeater = (brand: string | null, model: string | null): boolean => {
  if (!brand || !model) return false
  const key = getModelKey(brand, model)
  return SEVEN_SEATER_MODELS.has(key)
}

// Pricing per seat
const SEAT_PRICES: Record<string, number> = {
  driver: 250,
  passenger: 250,
  rear: 350,
  third_row: 300,
}

const fallbackLabel: Record<SeatSelection, string> = {
  driver_only: "1 seat",
  driver_passenger: "2 seats",
  full_5: "5 seats",
  full_7: "7 seats",
}

const PREVIEW_CONFIG: Record<
  SeatSelection,
  {
    positions: Array<[number, number, number]>
    scale: number
    camera: [number, number, number]
  }
> = {
  driver_only: {
    positions: [[0, -0.48, 0]],
    scale: 0.62,
    camera: [0, 0.3, 2.1],
  },
  driver_passenger: {
    positions: [
      [-0.42, -0.5, 0.18],
      [0.42, -0.5, 0.18],
    ],
    scale: 0.46,
    camera: [0, 0.32, 2.45],
  },
  full_5: {
    positions: [
      [-0.45, -0.52, 0.22],
      [0.45, -0.52, 0.22],
      [-0.48, -0.52, -0.34],
      [0, -0.52, -0.34],
      [0.48, -0.52, -0.34],
    ],
    scale: 0.35,
    camera: [0, 0.38, 2.85],
  },
  full_7: {
    positions: [
      [-0.46, -0.52, 0.28],
      [0.46, -0.52, 0.28],
      [-0.5, -0.52, -0.06],
      [0, -0.52, -0.06],
      [0.5, -0.52, -0.06],
      [-0.36, -0.52, -0.42],
      [0.36, -0.52, -0.42],
    ],
    scale: 0.32,
    camera: [0, 0.44, 3.05],
  },
}

function SeatOptionPreviewFallback({
  isSelected,
  optionId,
  compact = false,
}: {
  isSelected: boolean
  optionId: SeatSelection
  compact?: boolean
}) {
  const seatCountByOption: Record<SeatSelection, number> = {
    driver_only: 1,
    driver_passenger: 2,
    full_5: 5,
    full_7: 7,
  }
  const seatCount = seatCountByOption[optionId]
  let columnCount = 3
  if (optionId === "driver_only") {
    columnCount = 1
  } else if (optionId === "driver_passenger") {
    columnCount = 2
  }

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
        gap: compact ? 0.3 : 0.4,
        px: compact ? 0.55 : 0.7,
        pt: compact ? 0.55 : 0.7,
        pb: compact ? 1.7 : 2.1,
        height: "100%",
        alignContent: "center",
      }}
    >
      {Array.from({ length: seatCount }).map((_, index) => (
        <Box
          key={`${optionId}-${index}`}
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: compact ? 10 : 12,
          }}
        >
          <EventSeatIcon
            sx={{
              fontSize: compact ? 9 : 11,
              color: isSelected ? "rgba(255,255,255,0.9)" : "text.secondary",
            }}
          />
        </Box>
      ))}
    </Box>
  )
}

function SeatOptionPreviewThree({
  optionId,
  modelUrl,
}: {
  optionId: SeatSelection
  modelUrl: string
}) {
  const { scene } = useGLTF(modelUrl) as any
  const config = PREVIEW_CONFIG[optionId]

  return (
    <Canvas dpr={[1, 1.3]} frameloop="demand" camera={{ fov: 34, position: config.camera }}>
      <Suspense fallback={null}>
        <ambientLight intensity={1.1} />
        <directionalLight position={[3, 4, 2]} intensity={0.65} />
        <directionalLight position={[-2, 2, -2]} intensity={0.3} />
        {config.positions.map((position, index) => (
          <Clone
            key={`${optionId}-${index}`}
            object={scene}
            scale={config.scale}
            position={position}
            rotation={[0, Math.PI / 6 + index * 0.06, 0]}
          />
        ))}
      </Suspense>
    </Canvas>
  )
}

// eslint-disable-next-line sonarjs/cognitive-complexity
function SeatOptionPreview({
  isSelected,
  optionId,
  modelUrl,
  compact = false,
}: {
  isSelected: boolean
  optionId: SeatSelection
  modelUrl: string | null
  compact?: boolean
}) {
  return (
    <Box
      sx={{
        width: compact ? 74 : 88,
        height: compact ? 60 : 72,
        borderRadius: 2,
        overflow: "hidden",
        bgcolor: isSelected ? "grey.800" : "grey.100",
        border: "1px solid",
        borderColor: isSelected ? "primary.contrastText" : "divider",
        boxShadow: isSelected
          ? "inset 0 0 0 1px rgba(255,255,255,0.25)"
          : "inset 0 0 0 1px rgba(255,255,255,0.3)",
        pointerEvents: "none",
        position: "relative",
      }}
    >
      {modelUrl ? (
        <SeatOptionPreviewThree optionId={optionId} modelUrl={modelUrl} />
      ) : (
        <SeatOptionPreviewFallback isSelected={isSelected} optionId={optionId} compact={compact} />
      )}
      <Box
        sx={{
          position: "absolute",
          left: compact ? 5 : 6,
          bottom: 4,
          px: compact ? 0.55 : 0.75,
          py: compact ? 0.15 : 0.2,
          borderRadius: 1,
          fontSize: compact ? 8 : 9,
          fontWeight: 700,
          letterSpacing: "0.2px",
          bgcolor: isSelected ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.08)",
          color: isSelected ? "common.white" : "text.secondary",
          textTransform: "uppercase",
        }}
      >
        {fallbackLabel[optionId]}
      </Box>
      {isSelected && (
        <Box
          sx={{
            position: "absolute",
            top: compact ? 3 : 4,
            right: compact ? 3 : 4,
            width: compact ? 15 : 18,
            height: compact ? 15 : 18,
            borderRadius: "50%",
            bgcolor: "common.white",
            color: "common.black",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
          }}
        >
          <CheckIcon sx={{ fontSize: compact ? 11 : 14 }} />
        </Box>
      )}
    </Box>
  )
}

// eslint-disable-next-line sonarjs/cognitive-complexity
export function BrandSidebar({
  selectedBrand,
  selectedModel,
  selectedYear,
  onBrandSelect,
  onModelSelect,
  onYearSelect,
  onConfigSelect,
  activeStep,
  setActiveStep,
  onBack,
  onClose,
}: BrandSidebarProps) {
  const theme = useTheme()
  const isNarrowScreen = useMediaQuery(theme.breakpoints.down("lg"))
  const isShortScreen = useMediaQuery("(max-height: 860px)")
  const isVeryShortScreen = useMediaQuery("(max-height: 720px)")
  const denseSidebar = isNarrowScreen || isShortScreen
  const fieldSize = denseSidebar ? "small" : "medium"
  const logoHeight = denseSidebar ? 34 : 50
  const resolvedLogoHeight = isVeryShortScreen ? 26 : logoHeight

  const { modelUrl } = useSecureModelUrl(activeStep === "config" ? "chair" : null)
  const [makes, setMakes] = useState<Make[]>([])
  const [models, setModels] = useState<Model[]>([])
  const [loadingMakes, setLoadingMakes] = useState(false)
  const [loadingModels, setLoadingModels] = useState(false)

  // New State for Rev 2b - seat selection
  const [selectedSeatOption, setSelectedSeatOption] = useState<SeatSelection | null>(null)

  // Detect if model is 7-seater
  const modelIs7Seater = isSevenSeater(selectedBrand, selectedModel)

  useEffect(() => {
    if (!modelUrl) return
    useGLTF.preload(modelUrl)
  }, [modelUrl])

  const handleSeatOptionSelect = (optionId: SeatSelection) => {
    setSelectedSeatOption(optionId)
  }

  const handleStartDesigning = () => {
    if (!selectedSeatOption) return

    const option = SEAT_OPTIONS.find((o) => o.id === selectedSeatOption)
    if (!option) return

    // Calculate price based on selected seats
    let totalPrice = 0
    for (const seatId of option.seats) {
      totalPrice += SEAT_PRICES[seatId] || 0
    }

    onConfigSelect(selectedSeatOption, totalPrice)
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
        minHeight: 0,
        display: "flex",
        flexDirection: "column",
        bgcolor: "background.paper",
        p: denseSidebar ? 1.25 : 3,
        gap: denseSidebar ? 1 : 4,
        overflowY: "auto",
        overflowX: "hidden",
        WebkitOverflowScrolling: "touch",
        scrollbarGutter: "stable",
      }}
    >
      {/* Logo at top of sidebar */}
      <Box sx={{ display: "flex", justifyContent: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/logo.jpg"
          alt="MySeat Logo"
          style={{
            height: resolvedLogoHeight,
            width: "auto",
            objectFit: "contain",
          }}
        />
      </Box>

      <Box>
        <Typography variant={denseSidebar ? "h6" : "h5"} sx={{ fontWeight: 700, mb: 0.35 }}>
          Select your vehicle
        </Typography>
        {!isVeryShortScreen && (
          <Typography variant="body2" color="text.secondary">
            Choose your vehicle details to see available configurations.
          </Typography>
        )}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: denseSidebar ? 0.85 : 3 }}>
        {/* MAKE SELECTION */}
        <Autocomplete
          id="vehicle-make-select"
          size={fieldSize}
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
          sx={{
            "& .MuiInputBase-root": {
              minHeight: denseSidebar ? 40 : 56,
            },
          }}
        />

        {/* MODEL SELECTION */}
        <Autocomplete
          id="vehicle-model-select"
          size={fieldSize}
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
          sx={{
            "& .MuiInputBase-root": {
              minHeight: denseSidebar ? 40 : 56,
            },
          }}
        />

        {/* YEAR SELECTION */}
        <Autocomplete
          id="vehicle-year-select"
          size={fieldSize}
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
          sx={{
            "& .MuiInputBase-root": {
              minHeight: denseSidebar ? 40 : 56,
            },
          }}
        />
      </Box>

      {/* CONFIG SELECTION */}
      {/* Show only when step is config (which implies year selected) */}
      {activeStep === "config" && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          style={{ display: "flex", flexDirection: "column", minHeight: 0 }}
        >
          <Typography variant={denseSidebar ? "subtitle1" : "h6"} sx={{ mb: 0.7, mt: 0.1 }}>
            Select Seat Configuration
          </Typography>

          {/* Auto-detected seat count info */}
          {modelIs7Seater && (
            <Box
              sx={{
                mb: 1,
                p: denseSidebar ? 0.8 : 1.25,
                borderRadius: 2,
                bgcolor: "info.light",
                border: 1,
                borderColor: "info.main",
              }}
            >
              <Typography
                variant={denseSidebar ? "caption" : "body2"}
                color="info.dark"
                fontWeight={500}
              >
                This vehicle supports 7 seats
              </Typography>
            </Box>
          )}

          {!isVeryShortScreen && (
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>
              Choose which seats you want to customize:
            </Typography>
          )}

          {/* Seat Selection Buttons - Mutually Exclusive */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: denseSidebar ? 0.9 : 1.25,
              mb: denseSidebar ? 1.2 : 2,
            }}
          >
            {SEAT_OPTIONS.map((option) => {
              // Hide 7-seater option if model doesn't support it
              if (option.requiresSevenSeater && !modelIs7Seater) return null

              const isSelected = selectedSeatOption === option.id
              const price = option.seats.reduce(
                (sum, seatId) => sum + (SEAT_PRICES[seatId] || 0),
                0
              )

              return (
                <Button
                  key={option.id}
                  variant={isSelected ? "contained" : "outlined"}
                  onClick={() => handleSeatOptionSelect(option.id)}
                  sx={{
                    py: denseSidebar ? 1.05 : 1.5,
                    px: denseSidebar ? 1.25 : 2,
                    borderRadius: 2,
                    justifyContent: "flex-start",
                    textAlign: "left",
                    textTransform: "none",
                    borderWidth: isSelected ? 2 : 1,
                    borderColor: isSelected ? "primary.main" : "divider",
                    bgcolor: isSelected ? "primary.main" : "background.paper",
                    minHeight: denseSidebar ? 96 : 0,
                    "&:hover": {
                      borderColor: "primary.main",
                      bgcolor: isSelected ? "primary.dark" : "action.hover",
                    },
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                      gap: denseSidebar ? 1.15 : 2,
                    }}
                  >
                    <Box
                      sx={{
                        position: "relative",
                      }}
                    >
                      <SeatOptionPreview
                        isSelected={isSelected}
                        optionId={option.id}
                        modelUrl={modelUrl}
                        compact={denseSidebar}
                      />
                    </Box>
                    <Box sx={{ flex: 1, width: "100%" }}>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        sx={{
                          fontSize: denseSidebar ? 13 : 14,
                          lineHeight: 1.25,
                        }}
                        color={isSelected ? "primary.contrastText" : "text.primary"}
                      >
                        {option.label}
                      </Typography>
                      {!isVeryShortScreen && (
                        <Typography
                          variant="caption"
                          color={isSelected ? "primary.contrastText" : "text.secondary"}
                          sx={{ opacity: 0.8, lineHeight: 1.2 }}
                        >
                          {option.description}
                        </Typography>
                      )}
                    </Box>
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      color={isSelected ? "primary.contrastText" : "primary.main"}
                    >
                      ${price}
                    </Typography>
                  </Box>
                </Button>
              )
            })}
          </Box>

          <Button
            variant="contained"
            fullWidth
            size={denseSidebar ? "medium" : "large"}
            onClick={handleStartDesigning}
            disabled={!selectedSeatOption}
            sx={{
              py: denseSidebar ? 1.15 : 1.5,
              fontWeight: 700,
              borderRadius: 2,
              textTransform: "none",
              fontSize: denseSidebar ? "0.9rem" : "0.95rem",
            }}
          >
            Start Designing
          </Button>
        </motion.div>
      )}
    </Box>
  )
}
