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

    // Temporarily disabled to display the 3D model exactly as it was made with all original materials and textures.
    /*
    scene.traverse((child: any) => {
      if (child.isMesh && child.material) {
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
    */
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

    // Define rotation angles around Y axis (horizontal orbit) to capture multiple views
    const yRotations = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2, Math.PI / 4]
    const radius = originalPosition.length() || 150
    const height = originalPosition.y || 30

    for (const angle of yRotations) {
      camera.position.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius)
      camera.lookAt(0, height * 0.5, 0)
      camera.updateMatrixWorld()

      gl.render(scene, camera)

      try {
        const dataUrl = gl.domElement.toDataURL("image/png")
        screenshots.push(dataUrl)
      } catch {
        screenshots.push("")
      }

      await new Promise((resolve) => setTimeout(resolve, 80))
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
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 50, position: [0, 0, 150] }}
          gl={{ preserveDrawingBuffer: true }}
          style={{ position: "relative", zIndex: 0 }}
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

        {/* Transparent Watermark Overlay - Repeated Pattern */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            pointerEvents: "none",
            userSelect: "none",
            zIndex: 10,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gridTemplateRows: "repeat(3, 1fr)",
            alignItems: "center",
            justifyItems: "center",
            opacity: 0.15,
            filter: "grayscale(30%)",
          }}
        >
          {[...Array(9)].map((_, index) => (
            <div
              key={index}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                transform: `rotate(-15deg)`,
              }}
            >
              <img
                src="/logo.jpg"
                alt="MySeat"
                style={{
                  height: "32px",
                  width: "auto",
                }}
              />
              <div
                style={{
                  fontSize: "12px",
                  fontWeight: 600,
                  color: "#000",
                  letterSpacing: "0.5px",
                  whiteSpace: "nowrap",
                }}
              >
                MySeat
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }
)

SeatCanvas.displayName = "SeatCanvas"
