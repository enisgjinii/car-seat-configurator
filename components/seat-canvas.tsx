"use client"

import { OrbitControls, Stage, useGLTF } from "@react-three/drei"
import { Canvas, useThree, useFrame } from "@react-three/fiber"
import { useEffect, useImperativeHandle, useRef, forwardRef, useState } from "react"
import type * as THREE from "three"

// Preload the model to avoid pop-in
useGLTF.preload("/models/Car Seat 3D Model.glb")

interface SeatCanvasProps {
  partColors: {
    center: string
    side: string
    thread: string
    head: string
  }
}

export interface SeatCanvasRef {
  captureScreenshots: () => Promise<string[]>
}

function SeatModel({ partColors }: { partColors: SeatCanvasProps["partColors"] }) {
  const { scene } = useGLTF("/models/Car Seat 3D Model.glb") as any
  const modelRef = useRef<THREE.Group>(null)

  // Apply colors to materials when partColors change
  // Note: Since we don't know the exact material names yet, we will try to apply
  // the 'center' color to the main body as a test, or log names to console for debugging.
  useEffect(() => {
    if (!scene) return

    scene.traverse((child: any) => {
      if (child.isMesh && child.material) {
        // Clone material to avoid shared state issues if needed (though usually fine here)
        // child.material = child.material.clone()

        // DEBUG: Log material names to help us map them later
        // console.log("Mesh:", child.name, "Material:", child.material.name)

        // Simple heuristic for now:
        // formatting names to lower case for easier matching
        const name = child.name.toLowerCase()
        const matName = child.material.name.toLowerCase()

        if (name.includes("thread") || matName.includes("stitch")) {
          child.material.color.set(partColors.thread)
        } else if (name.includes("side") || matName.includes("bolster")) {
          child.material.color.set(partColors.side)
        } else {
          // Default everything else to center color for now
          child.material.color.set(partColors.center)
        }
      }
    })
  }, [scene, partColors])

  return <primitive object={scene} ref={modelRef} />
}

// Component to handle screenshot capture logic
function ScreenshotHandler({
  onReady,
}: {
  onReady: (captureFunc: () => Promise<string[]>) => void
}) {
  const { gl, camera, scene } = useThree()
  const [shouldCapture, setShouldCapture] = useState(false)
  const [captureIndex, setCaptureIndex] = useState(0)
  const [screenshots, setScreenshots] = useState<string[]>([])
  const [resolveCapture, setResolveCapture] = useState<((screenshots: string[]) => void) | null>(
    null
  )

  const originalPosition = useRef<THREE.Vector3 | null>(null)
  const originalRotation = useRef<THREE.Euler | null>(null)

  // Define camera positions for different angles
  const cameraAngles = [
    { position: [0, 50, 150], name: "front" },
    { position: [150, 50, 0], name: "side-right" },
    { position: [-150, 50, 0], name: "side-left" },
    { position: [0, 200, 50], name: "top" },
    { position: [100, 100, 100], name: "three-quarter" },
  ]

  // Use useFrame for reliable rendering and capture
  useFrame(() => {
    if (!shouldCapture) return

    if (captureIndex < cameraAngles.length) {
      const angle = cameraAngles[captureIndex]

      // Set camera position
      camera.position.set(angle.position[0], angle.position[1], angle.position[2])
      camera.lookAt(0, 0, 0)
      camera.updateProjectionMatrix()

      // Wait a frame for the render, then capture
      requestAnimationFrame(() => {
        const dataUrl = gl.domElement.toDataURL("image/png", 0.95)
        setScreenshots((prev) => [...prev, dataUrl])
        setCaptureIndex((prev) => prev + 1)
      })
    } else if (captureIndex === cameraAngles.length) {
      // Restore original camera position
      if (originalPosition.current && originalRotation.current) {
        camera.position.copy(originalPosition.current)
        camera.rotation.copy(originalRotation.current)
        camera.updateProjectionMatrix()
      }

      // Complete the capture
      if (resolveCapture) {
        resolveCapture(screenshots)
      }

      // Reset state
      setShouldCapture(false)
      setCaptureIndex(0)
      setScreenshots([])
      setResolveCapture(null)
    }
  })

  useEffect(() => {
    const captureScreenshots = async (): Promise<string[]> => {
      return new Promise((resolve) => {
        // Store original camera position
        originalPosition.current = camera.position.clone()
        originalRotation.current = camera.rotation.clone()

        // Reset and start capture
        setScreenshots([])
        setCaptureIndex(0)
        setResolveCapture(() => resolve)
        setShouldCapture(true)
      })
    }

    onReady(captureScreenshots)
  }, [gl, camera, scene, onReady])

  return null
}

export const SeatCanvas = forwardRef<SeatCanvasRef, SeatCanvasProps>(({ partColors }, ref) => {
  const captureRef = useRef<(() => Promise<string[]>) | null>(null)

  useImperativeHandle(ref, () => ({
    captureScreenshots: async () => {
      if (captureRef.current) {
        return await captureRef.current()
      }
      return []
    },
  }))

  return (
    <div className="relative h-full w-full overflow-hidden rounded-3xl border border-gray-200 bg-gray-100">
      {/* Helper Hint */}
      <div className="pointer-events-none absolute bottom-4 left-4 z-10 rounded-lg bg-white/80 px-3 py-1.5 text-xs font-medium text-gray-500 backdrop-blur-sm">
        Drag to Rotate • Scroll to Zoom
      </div>

      <Canvas shadows dpr={[1, 2]} camera={{ fov: 50, position: [0, 0, 150] }}>
        {/* Stage handles lighting and centering automatically */}
        <Stage environment="city" intensity={0.6} adjustCamera={1.2}>
          <SeatModel partColors={partColors} />
        </Stage>
        <OrbitControls makeDefault minPolarAngle={0} maxPolarAngle={Math.PI / 1.5} />
        <ScreenshotHandler onReady={(captureFunc) => (captureRef.current = captureFunc)} />
      </Canvas>
    </div>
  )
})

SeatCanvas.displayName = "SeatCanvas"
