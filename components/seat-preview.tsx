"use client"

import { Box, CircularProgress, Typography } from "@mui/material"
import { Center, Html, OrbitControls, Stage, useGLTF } from "@react-three/drei"
import { Canvas } from "@react-three/fiber"
import { Suspense, useEffect, useRef } from "react"

import { useSecureModelUrl } from "@/hooks/use-secure-model-url"

// import * as THREE from "three"
import type { SeatPart } from "./seat-configurator"

interface SeatPreviewProps {
  partColors: {
    center: string
    side: string
    thread: string
    head: string
    ai: string
  }
  activePart: SeatPart
}

function Loader() {
  return (
    <Html center>
      <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
        <CircularProgress size={40} thickness={4} sx={{ color: "primary.main" }} />
        <Typography
          variant="caption"
          sx={{
            color: "text.primary",
            fontWeight: 600,
            bgcolor: "background.paper",
            px: 1,
            py: 0.5,
            borderRadius: 1,
          }}
        >
          Loading 3D Model...
        </Typography>
      </Box>
    </Html>
  )
}

interface ModelProps {
  partColors: SeatPreviewProps["partColors"]
  modelUrl: string
}

function Model({ partColors, modelUrl }: ModelProps) {
  const gltf = useGLTF(modelUrl)
  // const textureLoader = useRef(new THREE.TextureLoader())

  useEffect(() => {
    // Temporarily disabled to display the 3D model exactly as it was made with all original materials and textures.
    /*
    gltf.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        const material = mesh.material as THREE.MeshStandardMaterial
        const name = mesh.name.toLowerCase()

        // Reset
        material.map = null
        material.needsUpdate = true

        let targetColor = ""

        // Heuristic mapping of parts to mesh names
        if (name.includes("center") || name.includes("cushion") || name.includes("main")) {
          // If we have an AI texture, apply it to the center/main part
          if (partColors.ai && partColors.ai.startsWith("data:")) {
            textureLoader.current.load(partColors.ai, (texture) => {
              texture.flipY = false
              texture.colorSpace = THREE.SRGBColorSpace
              material.map = texture
              material.color.setHex(0xff_ff_ff)
              material.needsUpdate = true
            })
            // Don't set color if texture is applied
            return
          }
          targetColor = partColors.center
        } else if (name.includes("side") || name.includes("bolster")) {
          targetColor = partColors.side
        } else if (name.includes("head") || name.includes("rest")) {
          targetColor = partColors.head
        } else if (
          name.includes("thread") ||
          name.includes("stitch") ||
          name.includes("pejt_koka_v3")
        ) {
          targetColor = partColors.thread
        } else {
          // Default fallback for unmatched parts
          targetColor = "#808080"
        }

        if (targetColor) {
          material.color.set(targetColor)
        }
      }
    })
    */
  }, [gltf, partColors])

  return (
    <Center>
      <primitive object={gltf.scene} rotation={[0, 0, 0]} />
    </Center>
  )
}

export function SeatPreview({ partColors, activePart }: SeatPreviewProps) {
  const controlsRef = useRef<any>(null)
  const { modelUrl } = useSecureModelUrl("chair")

  return (
    <Box
      sx={{
        flex: 1,
        width: "100%",
        height: "100%",
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
      }}
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{
          fov: 35,
          position: [1.3, 0.4, 2.2],
          near: 0.1,
          far: 100,
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <Suspense fallback={<Loader />}>
          <Stage environment="city" intensity={0.5} adjustCamera={false}>
            {modelUrl && <Model partColors={partColors} modelUrl={modelUrl} />}
          </Stage>
        </Suspense>
        <OrbitControls
          ref={controlsRef}
          makeDefault
          enablePan={false}
          minDistance={3}
          maxDistance={10}
          minPolarAngle={Math.PI / 4}
          maxPolarAngle={Math.PI / 2}
          target={[0, 0, 0]}
        />
      </Canvas>
    </Box>
  )
}
