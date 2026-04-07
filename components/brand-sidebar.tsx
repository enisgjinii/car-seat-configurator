"use client"

import CheckIcon from "@mui/icons-material/Check"
import EventSeatIcon from "@mui/icons-material/EventSeat"
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { alpha } from "@mui/material/styles"
import { motion } from "framer-motion"
import { useEffect, useMemo, useState } from "react"

import {
  getFullSeatSelectionForCapacity,
  normalizeSeatCapacity,
  SEAT_SELECTION_LABELS,
  SEAT_SELECTION_PRICES,
  type SeatSelection,
} from "@/lib/seat-selection"
import {
  normalizeVehicleBrand,
  normalizeVehicleCatalog,
  normalizeVehicleModel,
  normalizeVehicleYear,
  type VehicleBrand,
  type VehicleCatalog,
} from "@/lib/vehicle-catalog"

import type { Step } from "./seat-configurator"

interface BrandSidebarProps {
  selectedBrand: string | null
  selectedModel: string | null
  selectedYear: string | null
  selectedConfig?: SeatSelection | null
  onBrandSelect: (brand: string) => void
  onModelSelect: (model: string) => void
  onYearSelect: (year: string) => void
  onConfigSelect: (config: string, price: number) => void
  activeStep: Step
  setActiveStep: (step: Step) => void
  onBack?: () => void
  onClose?: () => void
}

interface SeatOption {
  id: SeatSelection
  label: string
  description: string
  price: number
  seatCount: number
}

const EMPTY_CATALOG: VehicleCatalog = {
  brands: [],
  models: [],
  years: [],
}

async function readJsonResponse<T>(response: Response): Promise<T> {
  const rawText = await response.text()

  if (!rawText) {
    throw new Error("The catalog service returned an empty response.")
  }

  try {
    return JSON.parse(rawText) as T
  } catch {
    if (!response.ok) {
      throw new Error(`Vehicle catalog request failed with status ${response.status}.`)
    }

    throw new Error("The vehicle catalog returned an invalid response.")
  }
}

async function fetchCatalogEndpoint<T>(url: string, fallbackMessage: string): Promise<T> {
  const response = await fetch(url, { cache: "no-store" })
  const data = await readJsonResponse<T & { error?: string }>(response)

  if (!response.ok) {
    throw new Error(
      typeof data === "object" && data !== null && "error" in data && typeof data.error === "string"
        ? data.error
        : fallbackMessage
    )
  }

  return data
}

async function fetchVehicleCatalog(): Promise<VehicleCatalog> {
  try {
    return normalizeVehicleCatalog(
      await fetchCatalogEndpoint<VehicleCatalog>("/api/catalog", "Failed to load vehicle catalog.")
    )
  } catch (error) {
    const message = error instanceof Error ? error.message : ""
    const shouldFallback =
      message.includes("status 404") ||
      message.includes("invalid response") ||
      message.includes("empty response")

    if (!shouldFallback) {
      throw error
    }

    const [brands, models, years] = await Promise.all([
      fetchCatalogEndpoint<unknown[]>("/api/brands", "Failed to load brand options."),
      fetchCatalogEndpoint<unknown[]>("/api/models", "Failed to load model options."),
      fetchCatalogEndpoint<unknown[]>("/api/years", "Failed to load year options."),
    ])

    return {
      brands: brands.map((brand) => normalizeVehicleBrand(brand)),
      models: models.map((model) => normalizeVehicleModel(model)),
      years: years.map((year) => normalizeVehicleYear(year)),
    }
  }
}

function getSeatPreviewColumnCount(seatCount: number): number {
  if (seatCount <= 1) return 1
  if (seatCount <= 2) return 2
  if (seatCount >= 7) return 4
  return 3
}

function getSeatOptionsForCapacity(seatCapacity: number): SeatOption[] {
  const normalizedCapacity = normalizeSeatCapacity(seatCapacity)
  const options: SeatOption[] = [
    {
      id: "driver_only",
      label: "Driver Seat Only",
      description: "Customize just the driver seat.",
      price: SEAT_SELECTION_PRICES.driver_only,
      seatCount: 1,
    },
    {
      id: "driver_passenger",
      label: "Driver + Passenger",
      description: "Customize the full front row.",
      price: SEAT_SELECTION_PRICES.driver_passenger,
      seatCount: 2,
    },
  ]

  const fullSelection = getFullSeatSelectionForCapacity(normalizedCapacity)
  if (fullSelection !== "driver_passenger") {
    options.push({
      id: fullSelection,
      label: SEAT_SELECTION_LABELS[fullSelection],
      description: `Customize the complete ${normalizedCapacity}-seat interior package.`,
      price: SEAT_SELECTION_PRICES[fullSelection],
      seatCount: normalizedCapacity,
    })
  }

  return options
}

function SeatOptionPreviewFallback({
  isSelected,
  seatCount,
  compact = false,
}: {
  isSelected: boolean
  seatCount: number
  compact?: boolean
}) {
  const columnCount = getSeatPreviewColumnCount(seatCount)

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: `repeat(${columnCount}, minmax(0, 1fr))`,
        gap: compact ? 0.45 : 0.55,
        px: compact ? 0.6 : 0.75,
        pt: compact ? 0.45 : 0.6,
        pb: compact ? 1.4 : 1.8,
        height: "100%",
        alignContent: "center",
      }}
    >
      {Array.from({ length: seatCount }).map((_, index) => (
        <Box
          key={`${seatCount}-${index}`}
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            minHeight: compact ? 10 : 12,
          }}
        >
          <EventSeatIcon
            sx={{
              fontSize: compact ? 14 : 16,
              color: isSelected ? "rgba(255,255,255,0.9)" : "text.secondary",
            }}
          />
        </Box>
      ))}
    </Box>
  )
}

function SeatOptionPreview({
  isSelected,
  label,
  seatCount,
  compact = false,
}: {
  isSelected: boolean
  label: string
  seatCount: number
  compact?: boolean
}) {
  return (
    <Box
      sx={{
        width: compact ? 72 : 88,
        height: compact ? 52 : 58,
        borderRadius: 1.5,
        overflow: "hidden",
        bgcolor: isSelected ? alpha("#1976d2", 0.08) : alpha("#000000", 0.02),
        border: "none",
        boxShadow: "inset 0 0 0 1px rgba(0,0,0,0.04)",
        pointerEvents: "none",
        position: "relative",
      }}
    >
      <SeatOptionPreviewFallback isSelected={isSelected} seatCount={seatCount} compact={compact} />
      <Box
        sx={{
          position: "absolute",
          left: compact ? 4 : 6,
          bottom: compact ? 4 : 5,
          px: compact ? 0.5 : 0.7,
          py: compact ? 0.1 : 0.2,
          borderRadius: 999,
          fontSize: compact ? 7 : 8,
          fontWeight: 700,
          letterSpacing: "0.25px",
          bgcolor: isSelected ? alpha("#1976d2", 0.12) : "grey.100",
          color: isSelected ? "primary.main" : "text.secondary",
          textTransform: "uppercase",
        }}
      >
        {label}
      </Box>
      {isSelected && (
        <Box
          sx={{
            position: "absolute",
            top: compact ? 2 : 4,
            right: compact ? 2 : 4,
            width: compact ? 14 : 16,
            height: compact ? 14 : 16,
            borderRadius: "50%",
            bgcolor: "primary.main",
            color: "primary.contrastText",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "none",
          }}
        >
          <CheckIcon sx={{ fontSize: compact ? 10 : 12 }} />
        </Box>
      )}
    </Box>
  )
}

function SeatOptionButton({
  option,
  denseSidebar,
  isSelected,
  onSelect,
}: {
  option: SeatOption
  denseSidebar: boolean
  isSelected: boolean
  onSelect: () => void
}) {
  return (
    <Button
      variant="outlined"
      onClick={onSelect}
      sx={{
        py: denseSidebar ? 0.55 : 0.8,
        px: denseSidebar ? 0.7 : 1.05,
        borderRadius: 1.5,
        justifyContent: "flex-start",
        textAlign: "left",
        textTransform: "none",
        border: "none",
        bgcolor: isSelected ? alpha("#1976d2", 0.06) : "background.paper",
        boxShadow: isSelected
          ? "inset 0 0 0 1px rgba(25,118,210,0.16)"
          : "inset 0 0 0 1px rgba(0,0,0,0.06)",
        minHeight: denseSidebar ? 64 : 78,
        "&:hover": {
          bgcolor: isSelected ? alpha("#1976d2", 0.08) : alpha("#1976d2", 0.03),
          boxShadow: isSelected
            ? "inset 0 0 0 1px rgba(25,118,210,0.2)"
            : "inset 0 0 0 1px rgba(25,118,210,0.08)",
        },
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          width: "100%",
          gap: denseSidebar ? 0.65 : 1,
        }}
      >
        <Box sx={{ position: "relative" }}>
          <SeatOptionPreview
            isSelected={isSelected}
            label={`${option.seatCount} seat${option.seatCount > 1 ? "s" : ""}`}
            seatCount={option.seatCount}
            compact={denseSidebar}
          />
        </Box>
        <Box sx={{ flex: 1, minWidth: 0, pr: denseSidebar ? 0.25 : 0.4 }}>
          <Typography
            variant="body2"
            fontWeight={600}
            sx={{
              fontSize: denseSidebar ? 11 : 12.75,
              lineHeight: 1.08,
            }}
            color="text.primary"
          >
            {option.label}
          </Typography>
        </Box>
        <Box
          sx={{
            minWidth: denseSidebar ? 44 : 54,
            pl: denseSidebar ? 0.25 : 0.6,
            display: "flex",
            justifyContent: "flex-end",
            alignSelf: "center",
          }}
        >
          <Typography
            variant="body2"
            fontWeight={700}
            sx={{ fontSize: denseSidebar ? 12 : 13.5, whiteSpace: "nowrap", lineHeight: 1 }}
            color={isSelected ? "primary.main" : "text.primary"}
          >
            ${option.price}
          </Typography>
        </Box>
      </Box>
    </Button>
  )
}

// eslint-disable-next-line sonarjs/cognitive-complexity
export function BrandSidebar({
  selectedBrand,
  selectedModel,
  selectedYear,
  selectedConfig,
  onBrandSelect,
  onModelSelect,
  onYearSelect,
  onConfigSelect,
  activeStep,
  setActiveStep,
}: BrandSidebarProps) {
  const theme = useTheme()
  const isNarrowScreen = useMediaQuery(theme.breakpoints.down("lg"))
  const isShortScreen = useMediaQuery("(max-height: 860px)")
  const isVeryShortScreen = useMediaQuery("(max-height: 720px)")
  const denseSidebar = isNarrowScreen || isShortScreen
  const fieldSize = denseSidebar ? "small" : "medium"
  const logoHeight = denseSidebar ? 34 : 50
  const resolvedLogoHeight = isVeryShortScreen ? 26 : logoHeight

  const [catalog, setCatalog] = useState<VehicleCatalog>(EMPTY_CATALOG)
  const [loadingCatalog, setLoadingCatalog] = useState(true)
  const [catalogError, setCatalogError] = useState<string | null>(null)
  const [selectedSeatOption, setSelectedSeatOption] = useState<SeatSelection | null>(null)

  useEffect(() => {
    let ignore = false

    const fetchCatalog = async () => {
      setLoadingCatalog(true)
      setCatalogError(null)

      try {
        const data = await fetchVehicleCatalog()

        if (!ignore) {
          setCatalog(data)
        }
      } catch (error) {
        if (!ignore) {
          setCatalogError((error as Error).message)
        }
      } finally {
        if (!ignore) {
          setLoadingCatalog(false)
        }
      }
    }

    fetchCatalog()

    return () => {
      ignore = true
    }
  }, [])

  const brands = catalog.brands
  const years = catalog.years.map((year) => year.year.toString())

  const selectedBrandRecord = useMemo(
    () => brands.find((brand) => brand.name === selectedBrand) || null,
    [brands, selectedBrand]
  )

  const availableModels = useMemo(() => {
    if (!selectedBrandRecord) return []
    return catalog.models.filter((model) => model.brand_id === selectedBrandRecord.id)
  }, [catalog.models, selectedBrandRecord])

  const selectedModelRecord = useMemo(
    () => availableModels.find((model) => model.name === selectedModel) || null,
    [availableModels, selectedModel]
  )

  const seatOptions = useMemo(
    () => getSeatOptionsForCapacity(selectedModelRecord?.seat_capacity ?? 5),
    [selectedModelRecord]
  )
  const brandNoOptionsText = loadingCatalog ? "Loading makes..." : "No brands found"
  const modelNoOptionsText = selectedBrandRecord
    ? "No models for this brand yet"
    : "Select a make first"
  let catalogStatusAlert: React.ReactNode = null
  if (catalogError) {
    catalogStatusAlert = <Alert severity="error">{catalogError}</Alert>
  } else if (!loadingCatalog && brands.length === 0) {
    catalogStatusAlert = (
      <Alert severity="info">
        No brands are available yet. Add brands, models, and years in the admin dashboard first.
      </Alert>
    )
  }

  useEffect(() => {
    if (!selectedYear) {
      setSelectedSeatOption(null)
      return
    }

    if (selectedConfig && seatOptions.some((option) => option.id === selectedConfig)) {
      setSelectedSeatOption(selectedConfig)
      return
    }

    setSelectedSeatOption((current) =>
      current && seatOptions.some((option) => option.id === current) ? current : null
    )
  }, [seatOptions, selectedConfig, selectedYear])

  const handleStartDesigning = () => {
    if (!selectedSeatOption) return

    const option = seatOptions.find((item) => item.id === selectedSeatOption)
    if (!option) return

    onConfigSelect(option.id, option.price)
  }

  const renderBrandOption = (props: React.HTMLAttributes<HTMLLIElement>, option: VehicleBrand) => (
    <li {...props} key={option.id}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.25, py: 0.25 }}>
        {option.image_url ? (
          <Box
            component="img"
            src={option.image_url}
            alt={`${option.name} logo`}
            sx={{
              width: 28,
              height: 28,
              objectFit: "contain",
              borderRadius: 1,
              bgcolor: "background.paper",
            }}
          />
        ) : (
          <Box
            sx={{
              width: 28,
              height: 28,
              borderRadius: 1,
              bgcolor: "grey.100",
              color: "text.secondary",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              fontWeight: 700,
            }}
          >
            {option.name.slice(0, 1)}
          </Box>
        )}
        <Typography variant="body2">{option.name}</Typography>
      </Box>
    </li>
  )

  return (
    <Box
      sx={{
        height: { xs: "auto", lg: "100%" },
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
      {/* Bottom-sheet handle indicator (mobile only) */}
      <Box sx={{ display: { xs: "flex", lg: "none" }, justifyContent: "center", mb: 0.25 }}>
        <Box sx={{ width: 36, height: 4, borderRadius: 2, bgcolor: "grey.300" }} />
      </Box>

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
        <Typography
          variant={denseSidebar ? "subtitle1" : "h6"}
          sx={{ fontWeight: 700, mb: denseSidebar ? 0.3 : 0.4, lineHeight: 1.05 }}
        >
          Select your vehicle
        </Typography>
      </Box>

      {catalogStatusAlert}

      <Box sx={{ display: "flex", flexDirection: "column", gap: denseSidebar ? 0.85 : 3 }}>
        <Autocomplete
          id="vehicle-make-select"
          size={fieldSize}
          options={brands}
          getOptionLabel={(option) => option.name}
          disabled={loadingCatalog}
          value={selectedBrandRecord}
          onChange={(_, newValue) => {
            if (!newValue) return
            onBrandSelect(newValue.name)
          }}
          renderOption={renderBrandOption}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Make"
              placeholder="Select Make"
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {loadingCatalog ? <CircularProgress color="inherit" size={20} /> : null}
                    {params.InputProps.endAdornment}
                  </>
                ),
              }}
            />
          )}
          noOptionsText={brandNoOptionsText}
          sx={{
            "& .MuiInputBase-root": {
              minHeight: denseSidebar ? 40 : 56,
            },
          }}
        />

        <Autocomplete
          id="vehicle-model-select"
          size={fieldSize}
          options={availableModels}
          getOptionLabel={(option) => option.name}
          disabled={!selectedBrandRecord || loadingCatalog}
          value={selectedModelRecord}
          onChange={(_, newValue) => {
            if (!newValue) return
            onModelSelect(newValue.name)
            setActiveStep("year")
          }}
          renderInput={(params) => (
            <TextField {...params} label="Model" placeholder="Select Model" />
          )}
          noOptionsText={modelNoOptionsText}
          sx={{
            "& .MuiInputBase-root": {
              minHeight: denseSidebar ? 40 : 56,
            },
          }}
        />

        <Autocomplete
          id="vehicle-year-select"
          size={fieldSize}
          options={years}
          disabled={!selectedModelRecord || loadingCatalog}
          value={selectedYear}
          onChange={(_, newValue) => {
            if (!newValue) return
            onYearSelect(newValue)
          }}
          renderInput={(params) => <TextField {...params} label="Year" placeholder="Select Year" />}
          noOptionsText="No years configured yet"
          sx={{
            "& .MuiInputBase-root": {
              minHeight: denseSidebar ? 40 : 56,
            },
          }}
        />
      </Box>

      {activeStep === "config" && selectedModelRecord && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          style={{ display: "flex", flexDirection: "column", minHeight: 0, flex: 1 }}
        >
          <Typography
            variant={denseSidebar ? "subtitle1" : "h6"}
            sx={{ fontWeight: 700, mb: denseSidebar ? 0.35 : 0.6, mt: 0.1, lineHeight: 1.05 }}
          >
            Select Seat Configuration
          </Typography>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: denseSidebar ? 0.5 : 0.8,
              mb: denseSidebar ? 0.85 : 1.5,
            }}
          >
            {seatOptions.map((option) => (
              <SeatOptionButton
                key={option.id}
                option={option}
                denseSidebar={denseSidebar}
                isSelected={selectedSeatOption === option.id}
                onSelect={() => setSelectedSeatOption(option.id)}
              />
            ))}
          </Box>

          <Button
            variant="contained"
            fullWidth
            size={denseSidebar ? "medium" : "large"}
            onClick={handleStartDesigning}
            disabled={!selectedSeatOption}
            sx={{
              mt: "auto",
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
