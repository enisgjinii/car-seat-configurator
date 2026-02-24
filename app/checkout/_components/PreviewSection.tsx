"use client"

import { Box, CircularProgress, Typography } from "@mui/material"
import { Center, Html, OrbitControls, Stage, useGLTF } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense, useEffect } from "react"
import * as THREE from "three"

useGLTF.preload("/models/Chair.glb")

interface PreviewSectionProps {
  partColors: Record<string, string>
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

function SeatModel({ partColors }: { partColors: Record<string, string> }) {
  const gltf = useGLTF("/models/Chair.glb")

  useEffect(() => {
    gltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        const mat = mesh.material as THREE.MeshStandardMaterial
        const name = mesh.name.toLowerCase()

        mat.map = null
        mat.needsUpdate = true

        if (name.includes("center") || name.includes("cushion") || name.includes("main")) {
          mat.color.set(partColors.center ?? "#808080")
        } else if (name.includes("side") || name.includes("bolster")) {
          mat.color.set(partColors.side ?? "#808080")
        } else if (name.includes("head") || name.includes("rest")) {
          mat.color.set(partColors.head ?? "#808080")
        } else if (
          name.includes("thread") ||
          name.includes("stitch") ||
          name.includes("pejt_koka_v3")
        ) {
          mat.color.set(partColors.thread ?? "#808080")
        } else {
          mat.color.set(partColors.center ?? "#808080")
        }
      }
    })
  }, [gltf, partColors])

  return (
    <Center>
      <primitive object={gltf.scene} scale={1.38} position={[0, -0.1, 0]} />
    </Center>
  )
}

export function PreviewSection({ partColors }: PreviewSectionProps) {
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
            <Stage
              environment="studio"
              intensity={0.72}
              adjustCamera={false}
              shadows={{ type: "contact", opacity: 0.4, blur: 1.5 }}
            >
              <SeatModel partColors={partColors} />
            </Stage>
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
