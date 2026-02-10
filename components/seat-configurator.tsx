"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import ChairIcon from "@mui/icons-material/Chair"
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft"
import CloseIcon from "@mui/icons-material/Close"
import MenuIcon from "@mui/icons-material/Menu"
import PaletteIcon from "@mui/icons-material/Palette"
import WeekendIcon from "@mui/icons-material/Weekend"
import {
  Box,
  Drawer,
  IconButton,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { AnimatePresence, motion } from "framer-motion"
import { useRef, useState } from "react"

import { BrandSidebar } from "./brand-sidebar"
import { useThemeMode } from "./mui-provider"
import { PartSelector } from "./part-selector"
// SeatVisualizer removed as per user request
import { SeatCanvas, type SeatCanvasRef } from "./seat-canvas"

export type SeatPart = "center" | "side" | "thread" | "head"
export type Step = "brand" | "model" | "year" | "config"
export type SeatSelection = "driver_only" | "driver_passenger" | "full_5" | "full_7"

export interface ColorOption {
  id: string
  name: string
  color: string
}

export default function SeatConfigurator() {
  const theme = useTheme()
  const { mode } = useThemeMode()
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"))
  const isTablet = useMediaQuery(theme.breakpoints.down("md"))

  const [selectedBrand, setSelectedBrand] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<string | null>(null)
  const [selectedYear, setSelectedYear] = useState<string | null>(null)
  const [selectedConfig, setSelectedConfig] = useState<string | null>(null)
  const [activeStep, setActiveStep] = useState<Step>("brand")
  const [activePart, setActivePart] = useState<SeatPart>("center")
  // Pricing State
  const [basePrice, setBasePrice] = useState(0)
  const [materialPrice, setMaterialPrice] = useState(0)
  const [isMember] = useState(false)

  // Ref for SeatCanvas to capture screenshots
  const seatCanvasRef = useRef<SeatCanvasRef>(null)

  const [partColors, setPartColors] = useState({
    center: "#f5f5f5",
    side: "#e0e0e0",
    thread: "#cccccc",
    head: "#f5f5f5",
  })
  const [showBrandSidebar, setShowBrandSidebar] = useState(true)
  const [showPartSelector, setShowPartSelector] = useState(false)
  const [seatSelection, setSeatSelection] = useState<SeatSelection>("full_5")

  const handleBrandSelect = (brand: string) => {
    setSelectedBrand(brand)
    setSelectedModel(null)
    setSelectedYear(null)
    setSelectedConfig(null)
    setActiveStep("model")
  }

  const handleModelSelect = (model: string) => {
    setSelectedModel(model)
    setSelectedConfig(null)
    setActiveStep("year")
  }

  const handleYearSelect = (year: string) => {
    setSelectedYear(year)
    setActiveStep("config")
  }

  const handleConfigSelect = (config: string, price: number) => {
    setSelectedConfig(config)
    setSeatSelection(config as SeatSelection)
    setBasePrice(price)
    setShowBrandSidebar(false)
    setShowPartSelector(true) // Auto-open right sidebar
  }

  const [designTab, setDesignTab] = useState("all")

  const handlePartColorChange = (part: SeatPart, color: string) => {
    setPartColors((prev) => ({ ...prev, [part]: color }))
  }

  const handlePriceUpdate = (additionalPrice: number) => {
    setMaterialPrice((prev) => prev + additionalPrice)
  }

  const handleCaptureScreenshots = async () => {
    if (seatCanvasRef.current) {
      try {
        const screenshots = await seatCanvasRef.current.captureScreenshots()
        setSeatPreviewImages(screenshots)
        return screenshots
      } catch (error) {
        console.error("Error capturing screenshots:", error)
        return []
      }
    }
    return []
  }

  const totalPrice = basePrice + materialPrice

  const isSelectionComplete =
    !!selectedBrand && !!selectedModel && !!selectedYear && !!selectedConfig

  const sidebarWidth = isTablet ? 280 : 320
  const partSelectorWidth = isTablet ? 260 : 300

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        overflow: "hidden",
        bgcolor: "background.default",
      }}
    >
      {/* App Bar REMOVED */}

      <Box sx={{ display: "flex", flex: 1, overflow: "hidden" }}>
        {/* Left Sidebar - Desktop */}
        <AnimatePresence mode="popLayout">
          {!isMobile && showBrandSidebar && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: sidebarWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
            >
              <Box
                sx={{
                  width: sidebarWidth,
                  height: "100%",
                  borderRight: 1,
                  borderColor: "divider",
                  bgcolor: "background.paper",
                }}
              >
                <IconButton
                  onClick={() => setShowBrandSidebar(false)}
                  sx={{ position: "absolute", top: 12, right: 12, zIndex: 1 }}
                  size="small"
                >
                  <ChevronLeftIcon />
                </IconButton>

                <BrandSidebar
                  selectedBrand={selectedBrand}
                  selectedModel={selectedModel}
                  onBrandSelect={handleBrandSelect}
                  onModelSelect={handleModelSelect}
                  onYearSelect={handleYearSelect}
                  onConfigSelect={handleConfigSelect}
                  activeStep={activeStep}
                  setActiveStep={setActiveStep}
                />
              </Box>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Left Drawer */}
        <Drawer
          anchor="left"
          open={isMobile && showBrandSidebar}
          onClose={() => setShowBrandSidebar(false)}
          PaperProps={{
            sx: {
              width: sidebarWidth,
              maxWidth: "90vw",
              bgcolor: "background.paper",
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              p: 2,
              borderBottom: 1,
              borderColor: "divider",
            }}
          >
            <Typography variant="subtitle1" fontWeight={600}>
              Select Brand
            </Typography>
            <IconButton onClick={() => setShowBrandSidebar(false)} size="small">
              <CloseIcon />
            </IconButton>
          </Box>
          <BrandSidebar
            selectedBrand={selectedBrand}
            selectedModel={selectedModel}
            onBrandSelect={handleBrandSelect}
            onModelSelect={handleModelSelect}
            onYearSelect={handleYearSelect}
            onConfigSelect={handleConfigSelect}
            activeStep={activeStep}
            setActiveStep={setActiveStep}
          />
        </Drawer>

        {/* Main Content */}
        <Box
          component={motion.div}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            bgcolor: mode === "light" ? "#f0f0f0" : "#0a0a0a",
            minWidth: 0,
            position: "relative",
            pt: 0,
          }}
        >
          {/* Main 3D Preview Area */}
          {selectedModel ? (
            <Box sx={{ width: "100%", height: "100%", position: "relative" }}>
              {/* Header: Logo & Vehicle Info - Only show when sidebar is closed */}
              {!showBrandSidebar && (
                <Box
                  sx={{
                    position: "absolute",
                    top: { xs: 16, md: 24 },
                    left: { xs: 56, md: 80 },
                    zIndex: 10,
                    display: "flex",
                    alignItems: "center",
                    gap: { xs: 1, md: 2 },
                    flexWrap: "wrap",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/logo.jpg"
                    alt="MySeat Logo"
                    style={{
                      height: 40,
                      width: "auto",
                      objectFit: "contain",
                    }}
                  />
                  <Box
                    sx={{
                      height: { xs: 16, md: 24 },
                      width: 2,
                      bgcolor: "divider",
                      display: { xs: "none", sm: "block" },
                    }}
                  />
                  <Typography
                    variant="h6"
                    color="text.secondary"
                    sx={{ fontSize: { xs: 12, md: 18 } }}
                  >
                    {selectedBrand} {selectedModel} {selectedYear}
                  </Typography>
                </Box>
              )}
              <SeatCanvas ref={seatCanvasRef} partColors={partColors} />

              {/* Bottom Tabs: Seat Selection */}
              {isSelectionComplete && (
                <Box
                  sx={{
                    position: "absolute",
                    bottom: { xs: 24, md: 32 },
                    left: "50%",
                    transform: "translateX(-50%)",
                    zIndex: 10,
                    bgcolor: "background.paper",
                    borderRadius: 4,
                    boxShadow: 3,
                    p: 0.5,
                    display: "flex",
                    gap: 0.5,
                  }}
                >
                  {["All Seats", "Drivers", "Passenger", "Rear"].map((tab) => {
                    const value = tab.toLowerCase().split(" ")[0]
                    const isActive = designTab === value || (value === "all" && designTab === "all")

                    return (
                      <Box
                        key={tab}
                        onClick={() => setDesignTab(value)}
                        sx={{
                          px: 2,
                          py: 1,
                          borderRadius: 3,
                          cursor: "pointer",
                          bgcolor: isActive ? "primary.main" : "transparent",
                          color: isActive ? "primary.contrastText" : "text.secondary",
                          transition: "all 0.2s",
                          "&:hover": { bgcolor: isActive ? "primary.main" : "action.hover" },
                        }}
                      >
                        <Typography variant="body2" fontWeight={600}>
                          {tab}
                        </Typography>
                      </Box>
                    )
                  })}
                </Box>
              )}
            </Box>
          ) : (
            <Box
              sx={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: (theme) =>
                  theme.palette.mode === "dark"
                    ? "linear-gradient(135deg, #1a1a1a 0%, #2a2a2a 100%)"
                    : "linear-gradient(135deg, #e0e0e0 0%, #f5f5f5 100%)",
              }}
            >
              <Typography variant="h5" color="text.secondary" fontWeight={500}>
                Select your vehicle to begin
              </Typography>
            </Box>
          )}

          {/* Floating Menu Button (Mobile & Desktop when closed) */}
          {!showBrandSidebar && (
            <Box sx={{ position: "absolute", top: 16, left: 16, zIndex: 20 }}>
              <IconButton
                onClick={() => setShowBrandSidebar(true)}
                sx={{
                  bgcolor: "background.paper",
                  boxShadow: 2,
                  "&:hover": { bgcolor: "background.paper" },
                }}
              >
                <MenuIcon />
              </IconButton>
            </Box>
          )}

          {isMobile && isSelectionComplete && (
            <Box sx={{ position: "absolute", top: 16, right: 16, zIndex: 20 }}>
              <IconButton
                onClick={() => setShowPartSelector(true)}
                sx={{
                  bgcolor: "background.paper",
                  boxShadow: 2,
                  "&:hover": { bgcolor: "background.paper" },
                }}
              >
                <PaletteIcon />
              </IconButton>
            </Box>
          )}

          {/* Price Display - Bottom Right */}
          {basePrice > 0 && (
            <Box
              sx={{
                position: "absolute",
                top: { xs: 70, md: "auto" },
                bottom: { xs: "auto", md: 24 },
                right: { xs: 16, md: 24 },
                zIndex: 10,
                pointerEvents: "auto",
                bgcolor: "background.paper",
                px: 2,
                py: 1,
                borderRadius: 3,
                boxShadow: 2,
                display: "flex",
                alignItems: "center",
                gap: 1,
                minWidth: "auto",
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
                sx={{
                  textTransform: "uppercase",
                  letterSpacing: 0.5,
                  fontSize: { xs: 10, md: 12 },
                }}
              >
                Total
              </Typography>
              <Typography
                variant="subtitle1"
                fontWeight={700}
                color="primary"
                sx={{ fontSize: { xs: 14, md: 18 } }}
              >
                ${totalPrice}
              </Typography>
            </Box>
          )}

          {/* Floating Part Selector Icons - Outside Right */}
          {!isMobile && isSelectionComplete && (
            <Box
              sx={{
                position: "absolute",
                top: 24,
                right: 24,
                display: "flex",
                flexDirection: "column",
                gap: 1.5,
                zIndex: 10,
              }}
            >
              {[
                {
                  id: "center" as SeatPart,
                  label: "Center",
                  icon: <WeekendIcon />,
                  tooltip: "Center Part",
                },
                {
                  id: "side" as SeatPart,
                  label: "Sides",
                  icon: <AirlineSeatReclineExtraIcon />,
                  tooltip: "Side Parts",
                },
                {
                  id: "thread" as SeatPart,
                  label: "Thread",
                  icon: <AutoAwesomeIcon />,
                  tooltip: "Thread/Stitching",
                },
                {
                  id: "head" as SeatPart,
                  label: "Headrest",
                  icon: <ChairIcon />,
                  tooltip: "Headrest",
                },
              ].map((part) => (
                <Tooltip key={part.id} title={part.tooltip} placement="left" arrow>
                  <IconButton
                    onClick={() => setActivePart(part.id)}
                    sx={{
                      width: 48,
                      height: 48,
                      borderRadius: "50%",
                      bgcolor: activePart === part.id ? "primary.main" : "background.paper",
                      color: activePart === part.id ? "primary.contrastText" : "text.primary",
                      border: 1,
                      borderColor: activePart === part.id ? "primary.main" : "divider",
                      boxShadow: 3,
                      transition: "all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)",
                      "&:hover": {
                        bgcolor: activePart === part.id ? "primary.dark" : "action.hover",
                        transform: "scale(1.1)",
                      },
                    }}
                  >
                    {part.icon}
                  </IconButton>
                </Tooltip>
              ))}
            </Box>
          )}
        </Box>

        {/* Right Sidebar - Desktop */}
        <AnimatePresence mode="popLayout">
          {!isMobile && isSelectionComplete && (
            <motion.div
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: partSelectorWidth, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              style={{ overflow: "hidden" }}
            >
              <Box
                sx={{
                  width: partSelectorWidth,
                  height: "100%",
                  borderLeft: 1,
                  borderColor: "divider",
                  bgcolor: "background.paper",
                  overflow: "hidden",
                }}
              >
                <PartSelector
                  activePart={activePart}
                  setActivePart={setActivePart}
                  partColors={partColors}
                  onColorChange={handlePartColorChange}
                  designTab={designTab}
                  onPriceUpdate={handlePriceUpdate}
                  isMember={isMember}
                  seatSelection={seatSelection}
                  vehicleInfo={{
                    brand: selectedBrand || "",
                    model: selectedModel || "",
                    year: selectedYear || "",
                  }}
                  totalPrice={totalPrice}
                  onCaptureScreenshots={handleCaptureScreenshots}
                />
              </Box>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Right Drawer */}
        {isMobile && isSelectionComplete && (
          <Drawer
            anchor="right"
            open={showPartSelector}
            onClose={() => setShowPartSelector(false)}
            PaperProps={{
              sx: {
                width: partSelectorWidth,
                maxWidth: "90vw",
                bgcolor: "background.paper",
              },
            }}
          >
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                p: 2,
                borderBottom: 1,
                borderColor: "divider",
              }}
            >
              <Typography variant="subtitle1" fontWeight={600}>
                Customize Colors
              </Typography>
              <IconButton onClick={() => setShowPartSelector(false)} size="small">
                <CloseIcon />
              </IconButton>
            </Box>
            <PartSelector
              activePart={activePart}
              setActivePart={setActivePart}
              partColors={partColors}
              onColorChange={handlePartColorChange}
              designTab={designTab}
              onPriceUpdate={handlePriceUpdate}
              isMember={isMember}
              seatSelection={seatSelection}
              vehicleInfo={{
                brand: selectedBrand || "",
                model: selectedModel || "",
                year: selectedYear || "",
              }}
              totalPrice={totalPrice}
              onCaptureScreenshots={handleCaptureScreenshots}
            />
          </Drawer>
        )}
      </Box>
    </Box>
  )
}
