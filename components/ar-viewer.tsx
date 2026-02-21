"use client"

/// <reference path="../types/model-viewer.d.ts" />

import "@google/model-viewer"

import ViewInArIcon from "@mui/icons-material/ViewInAr"
import { Box, Button, Dialog, IconButton, Typography, useMediaQuery, useTheme } from "@mui/material"
import { useEffect, useRef, useState } from "react"

// Type definitions
interface PartColors {
  center: string
  side: string
  thread: string
  head: string
}

const hexToRgba = (hex: string): [number, number, number, number] => {
  // If it's not a hex color, return white
  if (!hex.startsWith("#")) return [1, 1, 1, 1]

  const r = Number.parseInt(hex.slice(1, 3), 16) / 255
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255
  return [r, g, b, 1]
}

interface ARViewerProps {
  partColors: PartColors
  open: boolean
  onClose: () => void
}

export function ARViewer({ partColors, open, onClose }: ARViewerProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))
  const modelViewerRef = useRef<any>(null)
  const [isARSupported, setIsARSupported] = useState(false)

  useEffect(() => {
    if (!open || !modelViewerRef.current) return

    // Check if AR is supported after render
    const checkARSupport = () => {
      const modelViewer = modelViewerRef.current
      if (modelViewer) {
        setIsARSupported(modelViewer.canActivateAR || false)
      }
    }

    // Use setTimeout to check after render
    const timer = setTimeout(checkARSupport, 100)
    return () => clearTimeout(timer)
  }, [open])

  useEffect(() => {
    if (!modelViewerRef.current) return

    // Apply colors to the model-viewer materials
    const modelViewer = modelViewerRef.current

    const handleLoad = () => {
      const model = modelViewer.model
      if (!model) return

      // Find and color the meshes
      for (const material of model.materials) {
        const materialName = material.name?.toLowerCase() || ""

        // Apply colors based on mesh names
        if (materialName.includes("plysurface1") || materialName.includes("side")) {
          material.pbrMetallicRoughness.setBaseColorFactor(hexToRgba(partColors.side))
        } else if (materialName.includes("plysurface2") || materialName.includes("center")) {
          material.pbrMetallicRoughness.setBaseColorFactor(hexToRgba(partColors.center))
        } else if (materialName.includes("plysurface3") || materialName.includes("head")) {
          if (partColors.head.startsWith("data:") || partColors.head.startsWith("http")) {
            // Texture applied - for now, just show a base color (full texture support requires more complex setup)
            material.pbrMetallicRoughness.setBaseColorFactor([0.8, 0.8, 0.8, 1])
          } else {
            material.pbrMetallicRoughness.setBaseColorFactor(hexToRgba(partColors.head))
          }
        } else if (materialName.includes("thread")) {
          material.pbrMetallicRoughness.setBaseColorFactor(hexToRgba(partColors.thread))
        }
      }
    }

    modelViewer.addEventListener("load", handleLoad)
    return () => modelViewer.removeEventListener("load", handleLoad)
  }, [partColors])

  const handleARActivate = () => {
    if (modelViewerRef.current) {
      modelViewerRef.current.activateAR()
    }
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      fullScreen={isMobile}
      PaperProps={{
        sx: {
          bgcolor: "background.paper",
          backgroundImage: "none",
        },
      }}
    >
      <Box
        sx={{
          position: "relative",
          height: isMobile ? "100vh" : 600,
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* Header */}
        <Box
          sx={{
            p: 2,
            borderBottom: 1,
            borderColor: "divider",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="h6" fontWeight={600}>
            AR Preview
          </Typography>
          <IconButton onClick={onClose} size="small">
            ✕
          </IconButton>
        </Box>

        {/* Model Viewer */}
        <Box sx={{ flex: 1, position: "relative", bgcolor: "#f5f5f5" }}>
          {/* @ts-expect-error - model-viewer is a custom element from @google/model-viewer */}
          <model-viewer
            ref={modelViewerRef}
            src="/models/Chair_v001.glb"
            alt="Configured car seat"
            ar
            ar-modes="webxr scene-viewer quick-look"
            camera-controls
            touch-action="pan-y"
            auto-rotate
            shadow-intensity="1"
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "#f5f5f5",
            }}
          >
            <div slot="progress-bar" style={{ display: "none" }} />
            {/* @ts-expect-error - model-viewer is a custom element from @google/model-viewer */}
          </model-viewer>
        </Box>

        {/* AR Controls */}
        <Box
          sx={{
            p: 2,
            borderTop: 1,
            borderColor: "divider",
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          {isARSupported ? (
            <>
              <Typography variant="body2" color="text.secondary" textAlign="center">
                View this configured seat in your space using AR
              </Typography>
              <Button
                variant="contained"
                startIcon={<ViewInArIcon />}
                onClick={handleARActivate}
                size="large"
                fullWidth={isMobile}
              >
                View in AR
              </Button>
            </>
          ) : (
            <Box sx={{ textAlign: "center", py: 1 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                AR not available on this device
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Use an iOS or Android device with AR support to view in your space
              </Typography>
            </Box>
          )}

          <Typography variant="caption" color="text.secondary" textAlign="center">
            Rotate, zoom, and explore the 3D model above
          </Typography>
        </Box>
      </Box>
    </Dialog>
  )
}
