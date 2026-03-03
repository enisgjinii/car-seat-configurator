"use client"

import { Box, CircularProgress, Typography } from "@mui/material"
import { Center, Html, OrbitControls, Stage, useGLTF } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense, useEffect, useMemo } from "react"
import * as THREE from "three"

import { useSecureModelUrl } from "@/hooks/use-secure-model-url"

interface PreviewSectionProps {
  partColors: Record<string, string>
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
  modelUrl,
}: {
  partColors: Record<string, string>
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

      // Ensure independent materials so we don't mutate shared references
      if (!child.userData.__independentMaterials) {
        if (Array.isArray(child.material)) {
          child.material = child.material.map((m: any) => (m?.clone ? m.clone() : m))
        } else if (child.material?.clone) {
          child.material = child.material.clone()
        }
        child.userData.__independentMaterials = true
      }

      const materials = Array.isArray(child.material) ? child.material : [child.material]
      const colorValue = partColors[targetPart] ?? "#808080"
      const isTexture = isTextureSource(colorValue)

      for (const mat of materials) {
        if (!mat || !("color" in mat)) continue

        if (isTexture) {
          textureLoader.load(
            colorValue,
            (texture) => {
              texture.flipY = true
              texture.colorSpace = THREE.SRGBColorSpace
              texture.wrapS = THREE.RepeatWrapping
              texture.wrapT = THREE.RepeatWrapping
              texture.repeat.set(10, 10)
              texture.needsUpdate = true

              mat.map = texture
              mat.bumpMap = texture
              mat.bumpScale = 0.05
              mat.roughness = 0.85
              mat.metalness = 0.1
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
          mat.color.set(colorValue)
          mat.needsUpdate = true
        }
      }
    })
  }, [scene, partColors])

  return (
    <Center>
      <primitive object={scene} scale={1.38} position={[0, -0.1, 0]} />
    </Center>
  )
}

export function PreviewSection({ partColors }: PreviewSectionProps) {
  const { modelUrl } = useSecureModelUrl("chair")

  return (
    <Box
      sx={{
        width: "100%",
        aspectRatio: "1",
        display: "flex",
        flexDirection: "column",
        bgcolor: "#f0eeeb",
        position: "relative",
        borderRadius: 1,
        overflow: "hidden",
      }}
    >
      {/* Canvas */}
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
          <color attach="background" args={["#f0eeeb"]} />
          <Suspense fallback={<Loader />}>
            {modelUrl && (
              <Stage
                environment="studio"
                intensity={0.72}
                adjustCamera={false}
                shadows={{ type: "contact", opacity: 0.4, blur: 1.5 }}
              >
                <SeatModel partColors={partColors} modelUrl={modelUrl} />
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
    </Box>
  )
}
