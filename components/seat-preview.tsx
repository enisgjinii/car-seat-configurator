"use client"

import { Suspense, useRef, useEffect, useState } from "react"
import { Canvas } from "@react-three/fiber"
import { useGLTF, Stage, OrbitControls, Center, Html } from "@react-three/drei"
import { Box, Typography, CircularProgress } from "@mui/material"
import * as THREE from "three"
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
        <Typography variant="caption" sx={{ color: "text.primary", fontWeight: 600, bgcolor: "background.paper", px: 1, py: 0.5, borderRadius: 1 }}>
          Loading 3D Model...
        </Typography>
      </Box>
    </Html>
  )
}

interface ModelProps {
  partColors: SeatPreviewProps["partColors"]
}

function Model({ partColors }: ModelProps) {
  const gltf = useGLTF("/models/Car Seat 3D Model.glb")
  const textureLoader = useRef(new THREE.TextureLoader())
  // Debug state to see mesh names
  const [meshNames, setMeshNames] = useState<string[]>([])

  useEffect(() => {
    const names: string[] = []
    gltf.scene.traverse((child) => {
      if ((child as any).isMesh) {
        const mesh = child as THREE.Mesh
        const material = mesh.material as THREE.MeshStandardMaterial
        const name = mesh.name
        names.push(name)

        // Reset
        material.map = null
        material.needsUpdate = true

        // DEBUG: If AI texture is present, apply it to EVERYTHING to verify pipeline
        if (partColors.ai && partColors.ai.startsWith("data:")) {
           textureLoader.current.load(partColors.ai, (texture) => {
             texture.flipY = false
             texture.colorSpace = THREE.SRGBColorSpace
             material.map = texture
             material.color.setHex(0xffffff) 
             material.needsUpdate = true
           })
           return 
        }

        // HEURISTIC FALLBACK (If no AI texture)
        let targetColor = ""
        const lowerName = name.toLowerCase()
        if (lowerName.includes("center") || lowerName.includes("cushion") || lowerName.includes("main")) {
          targetColor = partColors.center
        } else if (lowerName.includes("side") || lowerName.includes("bolster")) {
          targetColor = partColors.side
        } else if (lowerName.includes("head") || lowerName.includes("rest")) {
          targetColor = partColors.head
        } else if (lowerName.includes("thread") || lowerName.includes("stitch")) {
          targetColor = partColors.thread
        } else {
          targetColor = "#808080" 
        }

        if (targetColor && !material.map) {
           material.color.set(targetColor)
        }
      }
    })
    // Update ref log (using alert purely for local dev immediate feedback if desired, but let's just log)
    console.log("Mesh Names:", names)
    // We can't easily render from inside Model without state, but logging is a good start.
    // Let's also attach them to window for easy debug if needed? No.
    
    // Actually, let's just apply to ALL for now.
  }, [gltf, partColors])
  
  return (
    <Center>
      <primitive 
        object={gltf.scene} 
        rotation={[0, 0, 0]}
      />
      {/* 
      <Html position={[0, 2, 0]}>
         <div style={{ background: 'white', padding: 10, fontSize: 10 }}>
           {meshNames.current.join(', ')}
         </div>
      </Html> 
      */}
    </Center>
  )
}

export function SeatPreview({ partColors, activePart }: SeatPreviewProps) {
  const controlsRef = useRef<any>(null)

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
          <Stage 
            environment="city" 
            intensity={0.5}
            adjustCamera={false}
          >
            <Model partColors={partColors} />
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
      <Typography 
        variant="caption" 
        sx={{ 
          position: "absolute", 
          bottom: 16, 
          left: 16, 
          color: "text.secondary",
          pointerEvents: "none",
        }}
      >
        Scroll to zoom, drag to rotate
      </Typography>
    </Box>
  )
}
