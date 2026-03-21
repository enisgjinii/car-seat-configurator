"use client"

import { Box, CircularProgress, Typography } from "@mui/material"
import { useEffect, useState } from "react"
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js"
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js"

import { useSecureModelUrl } from "@/hooks/use-secure-model-url"
import { extractHeadrestUVMap } from "@/lib/headrest-uv"

interface HeadrestUVDisplayProps {
  appliedTextureUrl?: string
}

export function HeadrestUVDisplay({ appliedTextureUrl }: HeadrestUVDisplayProps) {
  const { modelUrl } = useSecureModelUrl("chair")
  const [uvMapImage, setUvMapImage] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [gltfData, setGltfData] = useState<GLTF | null>(null)

  // Load GLTF model for UV extraction
  useEffect(() => {
    if (!modelUrl) return

    const loader = new GLTFLoader()
    loader.load(
      modelUrl,
      (gltf) => {
        console.log("[HeadrestUVDisplay] GLTF loaded successfully")
        setGltfData(gltf)
        setError(null)
      },
      undefined,
      (error) => {
        console.error("[HeadrestUVDisplay] Failed to load GLTF:", error)
        setError("Failed to load 3D model")
        setLoading(false)
      }
    )
  }, [modelUrl])

  // Generate UV map whenever gltfData loads or applied texture changes
  /* eslint-disable react-hooks/set-state-in-effect -- this effect intentionally tracks async UV extraction status */
  useEffect(() => {
    if (!gltfData) return

    setLoading(true)
    setError(null)
    console.log("[HeadrestUVDisplay] Extracting UV map...")
    extractHeadrestUVMap(gltfData, appliedTextureUrl)
      .then((dataUrl) => {
        if (dataUrl) {
          console.log("[HeadrestUVDisplay] UV map generated successfully")
          setUvMapImage(dataUrl)
          setError(null)
        } else {
          console.warn("[HeadrestUVDisplay] UV extraction returned empty")
          setError("Could not extract UV map from mesh")
        }
      })
      .catch((error_) => {
        console.error("[HeadrestUVDisplay] UV extraction failed:", error_)
        setError("Error generating UV map")
      })
      .finally(() => setLoading(false))
  }, [gltfData, appliedTextureUrl])
  /* eslint-enable react-hooks/set-state-in-effect */

  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 0.5,
          mb: 2,
          alignItems: "center",
          justifyContent: "center",
          minHeight: 200,
          border: "1px dashed",
          borderColor: "divider",
          borderRadius: 1,
          p: 2,
        }}
      >
        <CircularProgress size={28} />
        <Typography variant="caption" color="text.secondary">
          Loading UV map...
        </Typography>
      </Box>
    )
  }

  if (error) {
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
          mb: 2,
          p: 2,
          border: "1px dashed",
          borderColor: "error.main",
          borderRadius: 1,
          bgcolor: "rgba(244, 67, 54, 0.1)",
        }}
      >
        <Typography variant="caption" fontWeight={600} color="error">
          ⚠️ UV Map Error
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ whiteSpace: "pre-wrap" }}>
          {error}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ mt: 1, pt: 1, borderTop: "1px solid currentColor" }}
        >
          Check browser console for details. Model may not be loading from secure endpoint.
        </Typography>
      </Box>
    )
  }

  if (!uvMapImage)
    return (
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          gap: 1,
          mb: 2,
          p: 2,
          border: "1px dashed",
          borderColor: "warning.main",
          borderRadius: 1,
          bgcolor: "rgba(255, 193, 7, 0.1)",
        }}
      >
        <Typography variant="caption" fontWeight={600} color="warning.dark">
          ⓘ UV Map Not Generated
        </Typography>
        <Typography variant="caption" color="text.secondary">
          No UV wireframe could be extracted. Check browser console (F12) for details.
        </Typography>
      </Box>
    )

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: 0.5,
        mb: 2,
      }}
    >
      <Typography variant="caption" fontWeight={600} color="text.secondary">
        HEADREST UV MAP (polySurface3)
      </Typography>
      <Box
        sx={{
          position: "relative",
          width: "100%",
          aspectRatio: "1/1",
          borderRadius: 2,
          overflow: "hidden",
          border: 2,
          borderColor: "primary.main",
          bgcolor: "#1a1a1a",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={uvMapImage}
          alt="Headrest UV wireframe map"
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
          }}
        />
        <Box
          sx={{
            position: "absolute",
            bottom: 6,
            left: 6,
            bgcolor: "rgba(0,0,0,0.6)",
            color: "#00ff88",
            px: 1,
            py: 0.25,
            borderRadius: 1,
            fontSize: 10,
            fontWeight: 600,
          }}
        >
          UV Wireframe
        </Box>
      </Box>
    </Box>
  )
}
