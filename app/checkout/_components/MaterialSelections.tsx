"use client"

import { Box, Chip, Typography } from "@mui/material"
import { Center, useGLTF } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense, useEffect, useMemo } from "react"
import * as THREE from "three"

import {
  getMaterialByColor,
  seatDesigns,
  threadDesigns,
} from "@/components/part-selector/material-grid"
import { useSecureModelUrl } from "@/hooks/use-secure-model-url"

import { formatMaterialName } from "./types"

interface MaterialSelectionsProps {
  partColors: Record<string, string>
  appliedMaterials?: Record<string, { id: string; price: number } | null> | null
  seatPreviewImages?: string[]
}

const PARTS = [
  { id: "center", label: "Middle", meshPreview: "/mesh-previews/center.svg" },
  { id: "side", label: "Side Part", meshPreview: "/mesh-previews/side.svg" },
  { id: "thread", label: "Thread Part", meshPreview: "/mesh-previews/thread.svg" },
  { id: "head", label: "AI Part", meshPreview: "/mesh-previews/head.svg" },
] as const

type PartId = (typeof PARTS)[number]["id"]

function isTextureSource(value?: string): boolean {
  if (!value) return false
  return (
    value.startsWith("/") ||
    value.startsWith("data:image") ||
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://")
  )
}

function matchesPartMesh(partId: PartId, meshName: string): boolean {
  if (partId === "thread") {
    return meshName.includes("pejt_koka_v3")
  }

  if (partId === "side") {
    return (
      meshName.includes("plysurface1") ||
      meshName.includes("polysurface1") ||
      meshName.includes("plysurface4") ||
      meshName.includes("polysurface4") ||
      meshName.includes("plysurface5") ||
      meshName.includes("polysurface5") ||
      meshName.includes("side") ||
      meshName.includes("bolster")
    )
  }

  if (partId === "center") {
    return (
      meshName.includes("plysurface2") ||
      meshName.includes("polysurface2") ||
      meshName.includes("plysurface6") ||
      meshName.includes("polysurface6") ||
      meshName.includes("center") ||
      meshName.includes("cushion") ||
      meshName.includes("main")
    )
  }

  return (
    meshName.includes("plysurface3") ||
    meshName.includes("polysurface3") ||
    meshName.includes("head") ||
    meshName.includes("rest")
  )
}

function findMaterialById(id: string, isThread: boolean) {
  const designs = isThread ? threadDesigns : seatDesigns
  for (const design of designs) {
    const found = design.options.find((option) => option.id === id)
    if (found) return found
  }
  return null
}

function getValueLabel(value: string): string {
  if (!value) return "-"
  if (value.startsWith("#")) return value.toUpperCase()
  if (value.startsWith("data:image")) return "Uploaded Texture"
  if (value.startsWith("blob:")) return "Generated Texture"
  if (value.startsWith("/")) {
    const filename = value.split("/").pop() || value
    return filename
  }
  return value
}

function MeshPartPreview({
  partId,
  value,
  modelUrl,
}: {
  partId: PartId
  value?: string
  modelUrl: string
}) {
  const { scene: loadedScene } = useGLTF(modelUrl) as any
  const scene = useMemo(() => loadedScene.clone(true), [loadedScene])
  const previewConfig: Record<
    PartId,
    { scale: number; camera: [number, number, number]; fov: number }
  > = {
    center: { scale: 1.65, camera: [0.75, 0.16, 1], fov: 24 },
    side: { scale: 1.65, camera: [0.95, 0.2, 1.1], fov: 24 },
    thread: { scale: 8.5, camera: [0.15, 0.08, 0.42], fov: 20 },
    head: { scale: 2.8, camera: [0.2, 0.06, 0.65], fov: 22 },
  }

  useEffect(() => {
    const textureLoader = new THREE.TextureLoader()

    scene.traverse((child: any) => {
      if (!child.isMesh) return

      const meshName = String(child.name || "").toLowerCase()
      const visible = matchesPartMesh(partId, meshName)
      child.visible = visible
      if (!visible) return

      const materials = Array.isArray(child.material) ? child.material : [child.material]

      for (const mat of materials) {
        if (!mat || !("color" in mat)) continue

        if (isTextureSource(value)) {
          textureLoader.load(
            value!,
            (texture) => {
              texture.colorSpace = THREE.SRGBColorSpace
              texture.wrapS = THREE.RepeatWrapping
              texture.wrapT = THREE.RepeatWrapping
              texture.repeat.set(1.5, 1.5)
              mat.map = texture
              mat.color.set("#ffffff")
              mat.needsUpdate = true
            },
            undefined,
            () => {
              mat.map = null
              mat.color.set("#bdbdbd")
              mat.needsUpdate = true
            }
          )
        } else {
          mat.map = null
          mat.color.set(value?.startsWith("#") ? value : "#bdbdbd")
          mat.needsUpdate = true
        }
      }
    })
  }, [scene, partId, value])

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ fov: previewConfig[partId].fov, position: previewConfig[partId].camera }}
      style={{ width: "100%", height: "100%" }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[2, 3, 2]} intensity={0.7} />
      <directionalLight position={[-2, 1.5, -1.5]} intensity={0.35} />
      <Suspense fallback={null}>
        <Center>
          <primitive object={scene} scale={previewConfig[partId].scale} />
        </Center>
      </Suspense>
    </Canvas>
  )
}

export function MaterialSelections({
  partColors,
  appliedMaterials,
  seatPreviewImages,
}: MaterialSelectionsProps) {
  const { modelUrl } = useSecureModelUrl("chair")

  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: { xs: "1fr", md: "1fr" },
        gap: 1.25,
      }}
    >
      {PARTS.map((part) => {
        const isThread = part.id === "thread"
        const materialInfo = appliedMaterials?.[part.id]
        const colorCode = partColors?.[part.id]
        const fromColor = colorCode ? getMaterialByColor(colorCode, isThread) : null
        const fromId = materialInfo?.id ? findMaterialById(materialInfo.id, isThread) : null

        const materialName =
          fromColor?.name ||
          fromId?.name ||
          (materialInfo?.id ? formatMaterialName(materialInfo.id) : "Standard")
        const materialCode =
          fromColor?.code || fromId?.code || materialInfo?.id?.toUpperCase() || "-"
        const materialPrice = materialInfo?.price ?? fromColor?.price ?? fromId?.price ?? 0
        const valueLabel = getValueLabel(colorCode || "")
        const isTexture = isTextureSource(colorCode)

        return (
          <Box
            key={part.id}
            sx={{
              display: "flex",
              flexDirection: "column",
              gap: 1,
              p: 1.25,
              border: "1px solid #e7e2da",
              borderRadius: 1.5,
              bgcolor: "#fdfcfb",
            }}
          >
            <Typography
              sx={{
                fontSize: "0.65rem",
                letterSpacing: "0.12em",
                color: "#9b9b9b",
                textTransform: "uppercase",
                fontWeight: 700,
                lineHeight: 1,
              }}
            >
              {part.label}
            </Typography>

            <Box sx={{ display: "flex", gap: 1.1, alignItems: "flex-start" }}>
              <Box
                sx={{
                  width: { xs: 74, sm: 78 },
                  height: { xs: 74, sm: 78 },
                  borderRadius: 1,
                  border: "1px solid #dfdbd3",
                  bgcolor: "#f3f2ef",
                  overflow: "hidden",
                  position: "relative",
                  flexShrink: 0,
                }}
              >
                {modelUrl ? (
                  <MeshPartPreview partId={part.id} value={colorCode} modelUrl={modelUrl} />
                ) : null}

                <Box
                  sx={{
                    position: "absolute",
                    right: 4,
                    bottom: 4,
                    width: 24,
                    height: 24,
                    borderRadius: 0.6,
                    bgcolor: isTexture ? "#e0e0e0" : colorCode || "#e0e0e0",
                    backgroundImage: isTexture && colorCode ? `url(${colorCode})` : "none",
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    border: "1px solid #e0deda",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.16)",
                  }}
                />
              </Box>

              <Box
                sx={{ display: "flex", flexDirection: "column", gap: 0.4, flex: 1, minWidth: 0 }}
              >
                <Typography
                  sx={{
                    fontSize: { xs: "0.9rem", sm: "0.95rem" },
                    color: "#333",
                    fontWeight: 700,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {materialName}
                </Typography>

                <Box sx={{ display: "flex", alignItems: "center", gap: 0.45, flexWrap: "wrap" }}>
                  <Chip
                    label={materialCode}
                    size="small"
                    sx={{
                      height: 21,
                      fontSize: "0.64rem",
                      bgcolor: "#efede8",
                      color: "#666",
                      borderRadius: "6px",
                    }}
                  />
                  <Chip
                    label={isTexture ? "Texture" : "Color"}
                    size="small"
                    sx={{
                      height: 21,
                      fontSize: "0.64rem",
                      bgcolor: "#efede8",
                      color: "#666",
                      borderRadius: "6px",
                    }}
                  />
                  {materialPrice > 0 && (
                    <Chip
                      label={`+${materialPrice}$`}
                      size="small"
                      sx={{
                        height: 21,
                        fontSize: "0.64rem",
                        bgcolor: "#fff1f1",
                        color: "#c62828",
                        borderRadius: "6px",
                      }}
                    />
                  )}
                </Box>

                <Typography
                  sx={{
                    fontSize: "0.72rem",
                    color: "#8f8f8f",
                    lineHeight: 1.25,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {valueLabel}
                </Typography>
              </Box>
            </Box>
          </Box>
        )
      })}
    </Box>
  )
}
