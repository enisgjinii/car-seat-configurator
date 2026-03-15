"use client"

import "@google/model-viewer"

import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import ViewInArIcon from "@mui/icons-material/ViewInAr"
import { Box, Button, Container, IconButton, Paper, Typography } from "@mui/material"
import { useRouter, useSearchParams } from "next/navigation"
import { useEffect, useRef, useState } from "react"

import { useSecureModelUrl } from "@/hooks/use-secure-model-url"

import { SeatCanvas } from "./seat-canvas"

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
  if (!hex.startsWith("#")) return [1, 1, 1, 1]

  const r = Number.parseInt(hex.slice(1, 3), 16) / 255
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255
  return [r, g, b, 1]
}

export function ARPageViewer() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { modelUrl } = useSecureModelUrl("chair")
  const modelViewerRef = useRef<any>(null)

  // Parse configuration from URL
  const getInitialColors = (): PartColors => {
    const configParam = searchParams.get("config")
    if (configParam) {
      try {
        return JSON.parse(atob(configParam))
      } catch (error) {
        console.error("Failed to decode configuration:", error)
      }
    }
    return {
      center: "#f5f5f5",
      side: "#e0e0e0",
      thread: "#cccccc",
      head: "#f5f5f5",
    }
  }

  const [partColors] = useState<PartColors>(getInitialColors)
  const [isARSupported, setIsARSupported] = useState(false)
  const [autoLaunchAR, setAutoLaunchAR] = useState(true)

  // Check AR support
  useEffect(() => {
    if (!modelViewerRef.current) return

    const checkARSupport = () => {
      const modelViewer = modelViewerRef.current
      if (modelViewer) {
        const canAR = modelViewer.canActivateAR || false
        setIsARSupported(canAR)

        // Auto-launch AR on mobile if supported
        if (canAR && autoLaunchAR) {
          setTimeout(() => {
            modelViewer.activateAR()
            setAutoLaunchAR(false)
          }, 1000)
        }
      }
    }

    const timer = setTimeout(checkARSupport, 500)
    return () => clearTimeout(timer)
  }, [autoLaunchAR])

  // Apply colors to model
  useEffect(() => {
    if (!modelViewerRef.current) return

    const modelViewer = modelViewerRef.current

    const handleLoad = async () => {
      const model = modelViewer.model
      if (!model) return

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
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f5f5f5",
        display: "flex",
        flexDirection: "column",
      }}
    >
      {/* Header */}
      <Paper
        elevation={0}
        sx={{
          borderBottom: 1,
          borderColor: "divider",
          bgcolor: "white",
        }}
      >
        <Container maxWidth="lg">
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              py: 2,
            }}
          >
            <IconButton onClick={() => router.push("/")} edge="start">
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" fontWeight={600}>
              AR Preview
            </Typography>
            <Box sx={{ width: 40 }} />
          </Box>
        </Container>
      </Paper>

      {/* 3D Viewer */}
      <Box sx={{ flex: 1, position: "relative", minHeight: "60vh" }}>
        <SeatCanvas
          activePart="center"
          partColors={partColors}
          headrestDecalSettings={{ offsetX: 0, offsetY: 0, scale: 1, imageUrl: null }}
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

      {/* AR Button */}
      <Paper
        elevation={3}
        sx={{
          position: "sticky",
          bottom: 0,
          zIndex: 10,
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ p: 3, display: "flex", flexDirection: "column", gap: 2 }}>
            {isARSupported ? (
              <>
                <Typography variant="body2" color="text.secondary" textAlign="center">
                  Tap the button below to view this seat in your space
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  fullWidth
                  startIcon={<ViewInArIcon />}
                  onClick={handleARActivate}
                  sx={{
                    py: 1.5,
                    fontSize: "1.1rem",
                  }}
                >
                  View in AR
                </Button>
              </>
            ) : (
              <Box sx={{ textAlign: "center", py: 2 }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  AR not available
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  This device does not support AR. Try using a newer iOS or Android device.
                </Typography>
              </Box>
            )}
          </Box>
        </Container>
      </Paper>
    </Box>
  )
}
