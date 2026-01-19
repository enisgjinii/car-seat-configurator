"use client"

import CloseIcon from "@mui/icons-material/Close"
import DarkModeIcon from "@mui/icons-material/DarkMode"
import LightModeIcon from "@mui/icons-material/LightMode"
import MenuIcon from "@mui/icons-material/Menu"
import PaletteIcon from "@mui/icons-material/Palette"
import {
  AppBar,
  Box,
  Drawer,
  IconButton,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { AnimatePresence, motion } from "framer-motion"
import { useState } from "react"

import { BrandSidebar } from "./brand-sidebar"
import { useThemeMode } from "./mui-provider"
import { PartSelector } from "./part-selector"
import { SeatPreview } from "./seat-preview"

export type SeatPart = "center" | "side" | "thread" | "head" | "ai"
export type Step = "brand" | "model" | "year" | "config"

export interface ColorOption {
  id: string
  name: string
  color: string
}

export default function SeatConfigurator() {
  const theme = useTheme()
  const { mode, toggleTheme } = useThemeMode()
  const isMobile = useMediaQuery(theme.breakpoints.down("lg"))
  const isTablet = useMediaQuery(theme.breakpoints.down("md"))

  const [selectedBrand, setSelectedBrand] = useState<string | null>(null)
  const [selectedModel, setSelectedModel] = useState<string | null>(null)
  const [selectedYear, setSelectedYear] = useState<string | null>(null)
  const [selectedConfig, setSelectedConfig] = useState<string | null>(null)
  const [activeStep, setActiveStep] = useState<Step>("brand")
  const [activePart, setActivePart] = useState<SeatPart>("center")
  const [partColors, setPartColors] = useState({
    center: "#f5f5f5",
    side: "#e0e0e0",
    thread: "#cccccc",
    head: "#f5f5f5",
    ai: "#d4c4a8",
  })
  const [showBrandSidebar, setShowBrandSidebar] = useState(true)
  const [showPartSelector, setShowPartSelector] = useState(false)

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
    // Usually invalidates year too, but logic here implies purely sequential forward progress
  }

  const handleYearSelect = (year: string) => {
    setSelectedYear(year)
    setActiveStep("config")
  }

  const handleConfigSelect = (config: string) => {
    setSelectedConfig(config)
    setShowBrandSidebar(false)
  }

  const handlePartColorChange = (part: SeatPart, color: string) => {
    setPartColors((prev) => ({ ...prev, [part]: color }))
  }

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
      {/* App Bar */}
      {/* App Bar */}
      <AppBar
        position="absolute"
        elevation={0}
        sx={{
          bgcolor: "transparent",
          borderBottom: 0,
          zIndex: (theme) => theme.zIndex.drawer + 1,
          pointerEvents: "none", // Let clicks pass through empty areas
        }}
      >
        <Toolbar sx={{ justifyContent: "space-between", minHeight: { xs: 56, sm: 64 } }}>
          {/* Left: Menu (mobile) or Logo */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, pointerEvents: "auto" }}>
            <IconButton
              onClick={() => setShowBrandSidebar(true)}
              size="small"
              sx={{
                color: "text.primary",
                bgcolor: "rgba(255,255,255,0.1)",
                backdropFilter: "blur(4px)",
              }}
            >
              <MenuIcon />
            </IconButton>
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                color: "text.primary",
                fontSize: { xs: "1rem", sm: "1.25rem" },
                textShadow: "0 2px 4px rgba(0,0,0,0.1)", // Better visibility on transparent bg
              }}
            >
              SeatConfig
            </Typography>
          </Box>

          {/* Right: Palette (mobile only, theme toggle removed) */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, pointerEvents: "auto" }}>
            {isMobile && isSelectionComplete && (
              <IconButton
                onClick={() => setShowPartSelector(true)}
                size="small"
                sx={{
                  color: "text.primary",
                  bgcolor: "rgba(255,255,255,0.1)",
                  backdropFilter: "blur(4px)",
                }}
              >
                <PaletteIcon />
              </IconButton>
            )}
          </Box>
        </Toolbar>
      </AppBar>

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
                  overflow: "hidden",
                }}
              >
                <BrandSidebar
                  selectedBrand={selectedBrand}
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
            pt: { xs: 7, sm: 8 }, // Add padding top for absolute header
          }}
        >
          <SeatPreview partColors={partColors} activePart={activePart} />

          {/* Floating Part Selector Tabs - Outside Right */}
          {!isMobile && isSelectionComplete && (
            <Box
              sx={{
                position: "absolute",
                top: 16,
                right: 12,
                display: "flex",
                flexDirection: "column",
                gap: 0.5,
                zIndex: 10,
              }}
            >
              {[
                { id: "center" as SeatPart, label: "Center", tooltip: "Center" },
                { id: "side" as SeatPart, label: "Sides", tooltip: "Sides" },
                { id: "thread" as SeatPart, label: "Thread", tooltip: "Thread" },
                { id: "head" as SeatPart, label: "Head", tooltip: "Head" },
                { id: "ai" as SeatPart, label: "AI Pattern", tooltip: "AI Patterns" },
              ].map((part) => (
                <Tooltip key={part.id} title={part.tooltip} placement="left" arrow>
                  <IconButton
                    onClick={() => setActivePart(part.id)}
                    sx={{
                      width: "auto",
                      px: 2,
                      height: 36,
                      borderRadius: 1.5,
                      bgcolor: activePart === part.id ? "primary.main" : "background.paper",
                      color: activePart === part.id ? "primary.contrastText" : "text.primary",
                      border: 1,
                      borderColor: activePart === part.id ? "primary.main" : "divider",
                      fontWeight: 600,
                      fontSize: 11,
                      whiteSpace: "nowrap",
                      boxShadow: 2,
                      "&:hover": {
                        bgcolor: activePart === part.id ? "primary.dark" : "action.hover",
                      },
                    }}
                  >
                    {part.label}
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
                />
              </Box>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Right Drawer */}
        {isSelectionComplete && (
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
            />
          </Drawer>
        )}
      </Box>
    </Box>
  )
}
