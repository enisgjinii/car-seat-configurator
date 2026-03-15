"use client"

import "@google/model-viewer"

import ViewInArIcon from "@mui/icons-material/ViewInAr"
import {
  Box,
  Button,
  Dialog,
  IconButton,
  Paper,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { QRCodeSVG } from "qrcode.react"
import { useEffect, useRef, useState } from "react"

import type { HeadrestDecalSettings } from "@/hooks/use-seat-configurator"
import { useSecureModelUrl } from "@/hooks/use-secure-model-url"

import { SeatCanvas } from "./seat-canvas"

// Type definitions
interface PartColors {
  center: string
  side: string
  thread: string
  head: string
}

const isTextureSource = (value: string): boolean => {
  return (
    value.startsWith("data:image") ||
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("/")
  )
}

const getMaterialTargetPart = (materialName: string): keyof PartColors | null => {
  if (
    materialName.includes("plysurface1") ||
    materialName.includes("polysurface1") ||
    materialName.includes("plysurface4") ||
    materialName.includes("polysurface4") ||
    materialName.includes("plysurface5") ||
    materialName.includes("polysurface5") ||
    materialName.includes("side")
  ) {
    return "side"
  }

  if (
    materialName.includes("plysurface2") ||
    materialName.includes("polysurface2") ||
    materialName.includes("plysurface6") ||
    materialName.includes("polysurface6") ||
    materialName.includes("center")
  ) {
    return "center"
  }

  if (
    materialName.includes("plysurface3") ||
    materialName.includes("polysurface3") ||
    materialName.includes("head")
  ) {
    return "head"
  }

  if (
    materialName.includes("thread") ||
    materialName.includes("stitch") ||
    materialName.includes("pejt_koka_v3")
  ) {
    return "thread"
  }

  return null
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
  headrestDecalSettings?: HeadrestDecalSettings
  open: boolean
  onClose: () => void
}

export function ARViewer({
  partColors,
  headrestDecalSettings = { offsetX: 0, offsetY: 0, scale: 1, imageUrl: null },
  open,
  onClose,
}: ARViewerProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))
  const { modelUrl } = useSecureModelUrl("chair")
  const modelViewerRef = useRef<any>(null)
  const canvasReadyTimerRef = useRef<ReturnType<typeof globalThis.setTimeout> | null>(null)
  const [isARSupported, setIsARSupported] = useState(false)
  const [isCanvasReady, setIsCanvasReady] = useState(false)

  // Generate shareable AR URL with configuration
  const generateARUrl = () => {
    const baseUrl = globalThis.window === undefined ? "" : globalThis.location.origin
    const configData = btoa(JSON.stringify(partColors))
    return `${baseUrl}/ar?config=${configData}`
  }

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

    const handleLoad = async () => {
      const model = modelViewer.model
      if (!model) return

      // Find and color the meshes
      for (const material of model.materials) {
        const materialName = material.name?.toLowerCase() || ""

        const targetPart = getMaterialTargetPart(materialName)
        if (!targetPart) continue

        const value = partColors[targetPart]
        if (isTextureSource(value) && targetPart !== "thread") {
          try {
            const texture = await model.createTexture(value)
            material.pbrMetallicRoughness.baseColorTexture.setTexture(texture)
            material.pbrMetallicRoughness.setBaseColorFactor([1, 1, 1, 1])
          } catch {
            material.pbrMetallicRoughness.setBaseColorFactor([0.8, 0.8, 0.8, 1])
          }
        } else {
          material.pbrMetallicRoughness.setBaseColorFactor(hexToRgba(value))
        }
      }
    }

    modelViewer.addEventListener("load", handleLoad)
    if (modelViewer.model) {
      void handleLoad()
    }
    return () => modelViewer.removeEventListener("load", handleLoad)
  }, [partColors])

  useEffect(
    () => () => {
      if (canvasReadyTimerRef.current) {
        globalThis.clearTimeout(canvasReadyTimerRef.current)
      }
    },
    []
  )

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
      TransitionProps={{
        onEntered: () => {
          if (canvasReadyTimerRef.current) {
            globalThis.clearTimeout(canvasReadyTimerRef.current)
          }
          canvasReadyTimerRef.current = globalThis.setTimeout(() => {
            setIsCanvasReady(true)
          }, 120)
        },
        onExited: () => {
          if (canvasReadyTimerRef.current) {
            globalThis.clearTimeout(canvasReadyTimerRef.current)
            canvasReadyTimerRef.current = null
          }
          setIsCanvasReady(false)
        },
      }}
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
        <IconButton
          onClick={onClose}
          size="small"
          sx={{
            position: "absolute",
            top: 8,
            right: 8,
            zIndex: 2,
            bgcolor: "rgba(255, 255, 255, 0.9)",
            "&:hover": {
              bgcolor: "rgba(255, 255, 255, 1)",
            },
          }}
        >
          ✕
        </IconButton>

        <Box
          sx={{
            display: "flex",
            flex: 1,
            flexDirection: isMobile ? "column" : "row",
            minHeight: 0,
          }}
        >
          <Box
            sx={{
              flex: isMobile ? 1 : "1 1 56%",
              minHeight: 0,
              position: "relative",
              bgcolor: "#f5f5f5",
              borderBottom: isMobile ? 1 : 0,
              borderRight: isMobile ? 0 : 1,
              borderColor: "divider",
            }}
          >
            {isCanvasReady && (
              <SeatCanvas
                key={isMobile ? "ar-mobile" : "ar-desktop"}
                activePart="center"
                partColors={partColors}
                headrestDecalSettings={headrestDecalSettings}
                seatSelection="full_5"
                cameraFit={1.55}
                orbitTargetYOffset={2.2}
              />
            )}

            {modelUrl && (
              <model-viewer
                ref={modelViewerRef}
                src={modelUrl}
                alt="Configured car seat"
                ar
                ar-modes="webxr scene-viewer quick-look"
                camera-controls
                touch-action="pan-y"
                auto-rotate
                shadow-intensity="1"
                style={{
                  position: "absolute",
                  width: 1,
                  height: 1,
                  opacity: 0,
                  pointerEvents: "none",
                }}
              >
                <div slot="progress-bar" style={{ display: "none" }} />
              </model-viewer>
            )}
          </Box>

          <Box
            sx={{
              p: isMobile ? 2 : 1.5,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: isMobile ? 2 : 1.25,
              width: isMobile ? "100%" : 300,
              minWidth: isMobile ? 0 : 300,
              minHeight: 0,
              overflow: "hidden",
              boxSizing: "border-box",
            }}
          >
            <Box
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: isMobile ? 2 : 1.4,
                alignItems: "center",
                justifyContent: "center",
                minHeight: 0,
              }}
            >
              <Typography variant="body2" fontWeight={600} color="text.primary" textAlign="center">
                Scan QR Code with Your Phone
              </Typography>
              <Paper elevation={0} sx={{ p: 2, bgcolor: "white", borderRadius: 2 }}>
                <QRCodeSVG value={generateARUrl()} size={isMobile ? 200 : 184} level="H" />
              </Paper>
              <Typography
                variant="caption"
                color="text.secondary"
                textAlign="center"
                sx={{ maxWidth: 260 }}
              >
                Open your phone camera and scan this code to view the configured seat in AR on your
                mobile device
              </Typography>

              {isARSupported ? (
                <Button
                  variant="contained"
                  startIcon={<ViewInArIcon />}
                  onClick={handleARActivate}
                  size="large"
                  fullWidth={isMobile}
                >
                  View in AR
                </Button>
              ) : (
                <Box sx={{ textAlign: "center", py: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">
                    AR not available on this device.
                  </Typography>
                </Box>
              )}

              <Typography variant="caption" color="text.secondary" textAlign="center">
                Rotate, zoom, and explore the 3D model on the left
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </Dialog>
  )
}
