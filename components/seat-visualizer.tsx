"use client"

import { Box, Paper, Typography } from "@mui/material"
import { motion } from "framer-motion"

import type { SeatPart } from "./seat-configurator"

interface SeatVisualizerProps {
  config: string
  partColors: {
    center: string
    side: string
    thread: string
    head: string
    ai: string
  }
  activePart: SeatPart // For highlighting what we are editing
  designTab: string // "all", "drivers", "passenger", "rear"
}

// Simple SVG Seat Component
const SeatIcon = ({
  colorCenter,
  colorSide,
  colorThread,
  isActive,
  label,
}: {
  colorCenter: string
  colorSide: string
  colorThread: string
  isActive: boolean
  label?: string
}) => {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        position: "relative",
        opacity: isActive ? 1 : 0.5,
        transition: "opacity 0.3s ease",
        transform: isActive ? "scale(1.05)" : "scale(1)",
      }}
    >
      <svg width="100" height="140" viewBox="0 0 100 140">
        {/* Headrest */}
        <path
          d="M30 10 Q30 0 50 0 T70 10 V30 H30 Z"
          fill={colorSide}
          stroke={colorThread}
          strokeWidth="2"
        />
        {/* Side Bolster L */}
        <path
          d="M10 40 Q5 40 5 60 V120 Q5 130 15 130 H25 V40 H10 Z"
          fill={colorSide}
          stroke={colorThread}
          strokeWidth="2"
        />
        {/* Side Bolster R */}
        <path
          d="M90 40 Q95 40 95 60 V120 Q95 130 85 130 H75 V40 H90 Z"
          fill={colorSide}
          stroke={colorThread}
          strokeWidth="2"
        />
        {/* Center Backrest */}
        <path d="M25 35 H75 V130 H25 Z" fill={colorCenter} stroke={colorThread} strokeWidth="2" />
        {/* Horizontal Stitching Pattern in Center */}
        <path d="M25 55 H75" stroke={colorThread} strokeWidth="1" opacity="0.5" />
        <path d="M25 75 H75" stroke={colorThread} strokeWidth="1" opacity="0.5" />
        <path d="M25 95 H75" stroke={colorThread} strokeWidth="1" opacity="0.5" />
        <path d="M25 115 H75" stroke={colorThread} strokeWidth="1" opacity="0.5" />
      </svg>
      {label && (
        <Typography
          variant="caption"
          sx={{
            mt: 1,
            fontWeight: 600,
            bgcolor: isActive ? "primary.main" : "grey.300",
            color: isActive ? "common.white" : "text.secondary",
            px: 1,
            borderRadius: 1,
            fontSize: "0.7rem",
          }}
        >
          {label}
        </Typography>
      )}
    </Box>
  )
}

export function SeatVisualizer({ config, partColors, activePart, designTab }: SeatVisualizerProps) {
  // Determine if rear seats should be shown
  const showRear = !config.toLowerCase().includes("single cab")

  // Determine active seats based on designTab
  const isDriverActive = designTab === "all" || designTab === "drivers"
  const isPassActive = designTab === "all" || designTab === "passenger"
  const isRearActive = (designTab === "all" || designTab === "rear") && showRear

  // Resolve simplified colors (if AI texture is active, we might want to show that, but for now simplistic)
  const displayColors = {
    center: partColors.center,
    side: partColors.side,
    thread: partColors.thread === "transparent" ? "rgba(0,0,0,0.1)" : partColors.thread,
  }

  // If AI texture is applied, let's just hint it with a pattern or color override (Mock behavior)
  // In a real app, we'd use <pattern> in SVG. Here we simply keep hex unless it's an image URL, then fallback.
  if (partColors.ai && partColors.ai.startsWith("http")) {
    // Just a placeholder visual indication that AI texture is on
    // In reality we would map the image. For now, keep selected colors but maybe add an icon?
  }

  return (
    <Box
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        perspective: "1000px", // 3D effect preparation
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "2rem",
          alignItems: "center",
          padding: "2rem",
        }}
      >
        {/* Front Row */}
        <Box sx={{ display: "flex", gap: { xs: 2, md: 8 } }}>
          <SeatIcon
            colorCenter={displayColors.center}
            colorSide={displayColors.side}
            colorThread={displayColors.thread}
            isActive={isDriverActive}
            label="DRIVER"
          />
          <SeatIcon
            colorCenter={displayColors.center}
            colorSide={displayColors.side}
            colorThread={displayColors.thread}
            isActive={isPassActive}
            label="PASSENGER"
          />
        </Box>

        {/* Rear Row */}
        {showRear && (
          <Box
            sx={{
              display: "flex",
              gap: 1,
              p: 2,
              bgcolor: "rgba(0,0,0,0.03)",
              borderRadius: 4,
            }}
          >
            {[1, 2, 3].map((i) => (
              <SeatIcon
                key={i}
                colorCenter={displayColors.center}
                colorSide={displayColors.side}
                colorThread={displayColors.thread}
                isActive={isRearActive}
              />
            ))}
            <Box sx={{ position: "absolute", bottom: -24, width: "100%", textAlign: "center" }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  bgcolor: isRearActive ? "primary.main" : "grey.300",
                  color: isRearActive ? "common.white" : "text.secondary",
                  px: 1,
                  borderRadius: 1,
                  fontSize: "0.7rem",
                }}
              >
                REAR SEATS
              </Typography>
            </Box>
          </Box>
        )}

        {/* Legend / Info */}
        <Paper
          elevation={0}
          sx={{
            mt: 4,
            p: 1.5,
            border: 1,
            borderColor: "divider",
            borderRadius: 2,
            bgcolor: "background.paper",
            display: "flex",
            gap: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 16,
                height: 16,
                bgcolor: displayColors.center,
                border: 1,
                borderRadius: 0.5,
              }}
            />
            <Typography variant="caption" color="text.secondary">
              Middle
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 16,
                height: 16,
                bgcolor: displayColors.side,
                border: 1,
                borderRadius: 0.5,
              }}
            />
            <Typography variant="caption" color="text.secondary">
              Side
            </Typography>
          </Box>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box sx={{ width: 16, height: 16, borderTop: `2px dashed ${displayColors.thread}` }} />
            <Typography variant="caption" color="text.secondary">
              Thread
            </Typography>
          </Box>
        </Paper>
      </motion.div>
    </Box>
  )
}
