"use client"

import { Box, CircularProgress, Typography } from "@mui/material"
import { Center, Html, OrbitControls, Stage, useGLTF } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense, useEffect, useMemo } from "react"
import * as THREE from "three"

import { useSecureModelUrl } from "@/hooks/use-secure-model-url"
import type { CheckoutHeadrestDecalSettings } from "@/lib/checkout-data"
import { buildHeadrestCompositeTexture, getHeadrestArtworkSource } from "@/lib/headrest-artwork"

interface PreviewSectionProps {
  partColors: Record<string, string>
  headrestDecalSettings: CheckoutHeadrestDecalSettings
}

type MeshTargetPart = "side" | "center" | "head" | "thread"

function getMeshTargetPart(meshName: string): MeshTargetPart | null {
  if (
    meshName.includes("plysurface1") ||
    meshName.includes("polysurface1") ||
    meshName.includes("plysurface4") ||
    meshName.includes("polysurface4") ||
    meshName.includes("plysurface5") ||
    meshName.includes("polysurface5")
  ) {
    return "side"
  }

  if (
    meshName.includes("plysurface2") ||
    meshName.includes("polysurface2") ||
    meshName.includes("polysurface6") ||
    meshName.includes("plysurface6")
  ) {
    return "center"
  }

  if (meshName.includes("plysurface3") || meshName.includes("polysurface3")) {
    return "head"
  }

  if (meshName.includes("pejt_koka_v3") || meshName.includes("thread")) {
    return "thread"
  }

  return null
}

function isTextureSource(value: string): boolean {
  return (
    value.startsWith("data:image") ||
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("/")
  )
}

function disposeGeneratedHeadrestTexture(texture: any): void {
  if (texture?.userData?.generatedHeadrestComposite && texture.dispose) {
    texture.dispose()
  }
}

function ensureIndependentMaterials(child: any): void {
  if (child.userData.__independentMaterials) return

  if (Array.isArray(child.material)) {
    child.material = child.material.map((material: any) =>
      material?.clone ? material.clone() : material
    )
  } else if (child.material?.clone) {
    child.material = child.material.clone()
  }

  child.userData.__independentMaterials = true
}

function applyHeadrestPreviewMaterial(
  material: any,
  colorValue: string,
  headrestDecalSettings: CheckoutHeadrestDecalSettings
): void {
  material.userData = material.userData || {}
  const artworkSource = getHeadrestArtworkSource(headrestDecalSettings)
  if (!artworkSource) return

  const appearanceKey = `headrest:${colorValue}:${artworkSource}:${headrestDecalSettings.offsetX}:${headrestDecalSettings.offsetY}:${headrestDecalSettings.scale}`
  if (material.userData.appearanceKey === appearanceKey && material.map) {
    return
  }
  material.userData.appearanceKey = appearanceKey

  buildHeadrestCompositeTexture(colorValue, headrestDecalSettings, 8)
    .then((texture) => {
      if (!texture) return

      texture.userData = { ...texture.userData, generatedHeadrestComposite: true }
      disposeGeneratedHeadrestTexture(material.map)
      material.map = texture
      material.bumpMap = null
      material.bumpScale = 0
      material.roughness = 0.8
      material.metalness = 0.05
      material.color.set("#ffffff")
      material.needsUpdate = true
    })
    .catch(() => {
      disposeGeneratedHeadrestTexture(material.map)
      material.map = null
      material.color.set(colorValue.startsWith("#") ? colorValue : "#bdbdbd")
      material.needsUpdate = true
    })
}

function applyPreviewTexture(
  material: any,
  colorValue: string,
  textureLoader: THREE.TextureLoader
): void {
  textureLoader.load(
    colorValue,
    (texture) => {
      texture.flipY = true
      texture.colorSpace = THREE.SRGBColorSpace
      texture.wrapS = THREE.RepeatWrapping
      texture.wrapT = THREE.RepeatWrapping
      texture.repeat.set(10, 10)
      texture.needsUpdate = true

      disposeGeneratedHeadrestTexture(material.map)
      material.map = texture
      material.bumpMap = texture
      material.bumpScale = 0.05
      material.roughness = 0.85
      material.metalness = 0.1
      material.color.set("#ffffff")
      material.needsUpdate = true
    },
    undefined,
    () => {
      disposeGeneratedHeadrestTexture(material.map)
      material.map = null
      material.color.set("#bdbdbd")
      material.needsUpdate = true
    }
  )
}

function applyPreviewColor(material: any, colorValue: string): void {
  disposeGeneratedHeadrestTexture(material.map)
  material.map = null
  material.color.set(colorValue)
  material.needsUpdate = true
}

function Loader() {
  return (
    <Html center>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1.5,
          userSelect: "none",
        }}
      >
        <CircularProgress size={28} thickness={2} sx={{ color: "#1a1a1a" }} />
        <Typography
          sx={{
            color: "#aaa",
            fontSize: "0.65rem",
            letterSpacing: "0.14em",
            textTransform: "uppercase",
          }}
        >
          Loading model…
        </Typography>
      </Box>
    </Html>
  )
}

function SeatModel({
  partColors,
  headrestDecalSettings,
  modelUrl,
}: {
  partColors: Record<string, string>
  headrestDecalSettings: CheckoutHeadrestDecalSettings
  modelUrl: string
}) {
  const { scene: loadedScene } = useGLTF(modelUrl) as any
  const scene = useMemo(() => loadedScene.clone(true), [loadedScene])

  useEffect(() => {
    const textureLoader = new THREE.TextureLoader()

    scene.traverse((child: any) => {
      if (!child.isMesh) return

      const meshName = String(child.name || "").toLowerCase()
      const targetPart = getMeshTargetPart(meshName)
      if (!targetPart) return

      ensureIndependentMaterials(child)

      const materials = Array.isArray(child.material) ? child.material : [child.material]
      const colorValue = partColors[targetPart] ?? "#808080"
      const headrestArtworkSource =
        targetPart === "head" ? getHeadrestArtworkSource(headrestDecalSettings) : null
      const isTexture = isTextureSource(colorValue)

      for (const mat of materials) {
        if (!mat || !("color" in mat)) continue

        if (targetPart === "head" && headrestArtworkSource) {
          applyHeadrestPreviewMaterial(mat, colorValue, headrestDecalSettings)
          continue
        }

        if (isTexture) {
          applyPreviewTexture(mat, colorValue, textureLoader)
        } else {
          applyPreviewColor(mat, colorValue)
        }
      }
    })
  }, [scene, partColors, headrestDecalSettings])

  return (
    <Center>
      <primitive object={scene} scale={1.38} position={[0, -0.1, 0]} />
    </Center>
  )
}

export function PreviewSection({ partColors, headrestDecalSettings }: PreviewSectionProps) {
  const { modelUrl } = useSecureModelUrl("chair")

  return (
    <Box
      sx={{
        width: "100%",
        height: { xs: 320, sm: 400, lg: "clamp(420px, 58vh, 620px)" },
        display: "flex",
        flexDirection: "column",
        bgcolor: "transparent",
        position: "relative",
        borderRadius: 4,
        overflow: "hidden",
        background:
          "radial-gradient(circle at top, rgba(255,255,255,0.95) 0%, rgba(244,239,232,0.92) 55%, rgba(231,223,212,0.96) 100%)",
        border: "1px solid rgba(33, 28, 20, 0.08)",
      }}
    >
      <Box sx={{ width: "100%", height: "100%" }}>
        <Canvas
          shadows
          dpr={[1.5, 3]}
          camera={{ fov: 27, position: [0.9, 0.25, 1.45], near: 0.1, far: 100 }}
          style={{ width: "100%", height: "100%" }}
          gl={{ preserveDrawingBuffer: true, antialias: true, powerPreference: "high-performance" }}
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping
            gl.toneMappingExposure = 1.05
            gl.outputColorSpace = THREE.SRGBColorSpace
          }}
        >
          <color attach="background" args={["#f4efe8"]} />
          <Suspense fallback={<Loader />}>
            {modelUrl && (
              <Stage
                environment="studio"
                intensity={0.72}
                adjustCamera={false}
                shadows={{ type: "contact", opacity: 0.4, blur: 1.5 }}
              >
                <SeatModel
                  partColors={partColors}
                  headrestDecalSettings={headrestDecalSettings}
                  modelUrl={modelUrl}
                />
              </Stage>
            )}
          </Suspense>
          <OrbitControls
            makeDefault
            enablePan={false}
            minDistance={1}
            maxDistance={4}
            minPolarAngle={Math.PI / 6}
            maxPolarAngle={(Math.PI * 2) / 3}
            autoRotate
            autoRotateSpeed={0.6}
          />
        </Canvas>
      </Box>
      <Box
        sx={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 26%, rgba(84,62,31,0.06) 100%)",
        }}
      />
    </Box>
  )
}
