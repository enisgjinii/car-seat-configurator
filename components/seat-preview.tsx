"use client"

import { Suspense, useRef } from "react"
import { Canvas } from "@react-three/fiber"
import { useGLTF, Stage, OrbitControls, Center } from "@react-three/drei"
import { Box, Typography } from "@mui/material"
import type { SeatPart } from "./seat-configurator"

interface SeatPreviewProps {
  partColors: {
    center: string
    side: string
    thread: string
  }
  activePart: SeatPart
}

function Model() {
  const gltf = useGLTF("/models/Car Seat 3D Model.glb")
  
  return (
    <Center>
      <primitive 
        object={gltf.scene} 
        rotation={[0, 0, 0]}
      />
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
          fov: 45, 
          position: [0, 0.5, 5],
          near: 0.1,
          far: 100,
        }} 
        style={{ width: "100%", height: "100%" }}
      >
        <Suspense fallback={null}>
          <Stage 
            environment="city" 
            intensity={0.5}
            adjustCamera={false}
          >
            <Model />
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
