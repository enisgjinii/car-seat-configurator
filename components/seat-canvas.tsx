"use client"

import { OrbitControls, Stage, useGLTF } from "@react-three/drei"
import { Canvas, useThree } from "@react-three/fiber"
import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef } from "react"
import * as THREE from "three"

// Preload the model to avoid pop-in
useGLTF.preload("/models/Chair_v001.glb")

interface SeatCanvasProps {
  activePart: string // Changed from specific type for simplicity or import it
  partColors: {
    center: string
    side: string
    thread: string
    head: string
  }
  seatSelection: string
}

export interface SeatCanvasRef {
  captureScreenshots: () => Promise<string[]>
}

function SeatModel({ partColors }: { partColors: SeatCanvasProps["partColors"] }) {
  const { scene } = useGLTF("/models/Chair_v001.glb") as any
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

  const captureScreenshots = useCallback(async (): Promise<string[]> => {
    const screenshots: string[] = []

    // Store original camera state
    const originalPosition = camera.position.clone()
    const originalQuaternion = camera.quaternion.clone()

    // Define camera positions for different angles (relative to model center)
    const cameraAngles = [
      { position: new THREE.Vector3(0, 30, 120), name: "front" },
      { position: new THREE.Vector3(120, 30, 0), name: "side-right" },
      { position: new THREE.Vector3(-120, 30, 0), name: "side-left" },
      { position: new THREE.Vector3(0, 150, 30), name: "top" },
      { position: new THREE.Vector3(80, 60, 80), name: "three-quarter" },
    ]

    for (const angle of cameraAngles) {
      // Set camera position
      camera.position.copy(angle.position)
      camera.lookAt(0, 0, 0)
      camera.updateMatrixWorld()

      // Render the scene
      gl.render(scene, camera)

      // Capture the image
      try {
        const dataUrl = gl.domElement.toDataURL("image/png")
        screenshots.push(dataUrl)
      } catch (error) {
        console.error("Error capturing screenshot:", error)
        screenshots.push("")
      }

      // Small delay between captures
      await new Promise((resolve) => setTimeout(resolve, 50))
    }

    // Restore original camera state
    camera.position.copy(originalPosition)
    camera.quaternion.copy(originalQuaternion)
    camera.updateMatrixWorld()
    gl.render(scene, camera)

    return screenshots
  }, [gl, camera, scene])

  useEffect(() => {
    onReady(captureScreenshots)
  }, [captureScreenshots, onReady])

  return null
}

export const SeatCanvas = forwardRef<SeatCanvasRef, SeatCanvasProps>(
  ({ partColors, activePart, seatSelection }, ref) => {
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

        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 50, position: [0, 0, 150] }}
          gl={{ preserveDrawingBuffer: true }}
        >
          {/* Stage handles lighting and centering automatically */}
          <Stage environment="city" intensity={0.6} adjustCamera={1.2}>
            <SeatModel partColors={partColors} />
          </Stage>
          <OrbitControls
            makeDefault
            minPolarAngle={0}
            maxPolarAngle={Math.PI / 1.5}
            enablePan={false}
          />
          <ScreenshotHandler onReady={(captureFunc) => (captureRef.current = captureFunc)} />
        </Canvas>
      </div>
    )
  }
)

SeatCanvas.displayName = "SeatCanvas"
