"use client"

import "@google/model-viewer"

import QrCodeIcon from "@mui/icons-material/QrCode2"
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
  const [isARSupported, setIsARSupported] = useState(false)
  const [showQR, setShowQR] = useState(false)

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
          <SeatCanvas
            activePart="center"
            partColors={partColors}
            headrestDecalSettings={headrestDecalSettings}
            seatSelection="full_5"
          />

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
          {showQR ? (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, alignItems: "center" }}>
              <Typography variant="body2" fontWeight={600} color="text.primary">
                Scan QR Code with Your Phone
              </Typography>
              <Paper elevation={0} sx={{ p: 2, bgcolor: "white", borderRadius: 2 }}>
                <QRCodeSVG value={generateARUrl()} size={200} level="H" />
              </Paper>
              <Typography
                variant="caption"
                color="text.secondary"
                textAlign="center"
                sx={{ maxWidth: 300 }}
              >
                Open your phone camera and scan this code to view the configured seat in AR on your
                mobile device
              </Typography>
              <Button variant="outlined" onClick={() => setShowQR(false)} size="small">
                Back to 3D View
              </Button>
            </Box>
          ) : (
            <>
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
                <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <Box sx={{ textAlign: "center", py: 1 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      AR not available on this device
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Scan QR code to view on your mobile device
                    </Typography>
                  </Box>
                  <Button
                    variant="contained"
                    startIcon={<QrCodeIcon />}
                    onClick={() => setShowQR(true)}
                    size="large"
                    fullWidth
                  >
                    Show QR Code
                  </Button>
                </Box>
              )}

              <Typography variant="caption" color="text.secondary" textAlign="center">
                Rotate, zoom, and explore the 3D model above
              </Typography>
            </>
          )}
        </Box>
      </Box>
    </Dialog>
  )
}
