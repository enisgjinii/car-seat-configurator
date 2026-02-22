"use client"

import { OrbitControls, Stage, useGLTF } from "@react-three/drei"
import { Canvas, useThree } from "@react-three/fiber"
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from "react"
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

type MeshTargetPart = "side" | "center" | "head"

function getMeshTargetPart(meshName: string): MeshTargetPart | null {
  if (meshName.includes("plysurface1") || meshName.includes("polysurface1")) {
    return "side"
  }

  if (
    meshName.includes("plysurface2") ||
    meshName.includes("polysurface2") ||
    meshName.includes("polysurface6") ||
    meshName.includes("plysurface6") ||
    meshName.includes("plysurface3") || // Also route surface3 here as requested by user
    meshName.includes("polysurface3")
  ) {
    return "center"
  }

  // Assuming headrest is polysurface4 or polysurface5 since 1,2,3,6 are Side/Center
  if (
    meshName.includes("plysurface4") ||
    meshName.includes("polysurface4") ||
    meshName.includes("plysurface5") ||
    meshName.includes("polysurface5")
  ) {
    return "head"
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

function getMeshMaterials(child: any): any[] {
  return Array.isArray(child.material) ? child.material : [child.material]
}

function applyTextureMaterial(
  material: any,
  textureLoader: THREE.TextureLoader,
  textureSource: string
): void {
  // Store original color to restore if texture fails
  const originalColor =
    "color" in material ? (material.color as THREE.Color).clone() : new THREE.Color("#f5f5f5")

  textureLoader.load(
    textureSource,
    (texture) => {
      // Success: apply the texture
      texture.flipY = true
      texture.colorSpace = THREE.SRGBColorSpace
      texture.wrapS = THREE.RepeatWrapping
      texture.wrapT = THREE.RepeatWrapping
      // Increase repeat to make the fabric pattern scale look better on the model
      // Given the small tile size from otomid, we need much higher tiling
      texture.repeat.set(10, 10)
      texture.minFilter = THREE.LinearMipmapLinearFilter
      texture.magFilter = THREE.LinearFilter
      texture.needsUpdate = true

      material.map = texture
      // Try using the same texture for roughness/bump to add physical texture feel
      material.bumpMap = texture
      material.bumpScale = 0.05

      material.roughness = 0.85
      material.metalness = 0.1

      if ("color" in material) {
        material.color.set("#ffffff")
      }
      material.needsUpdate = true
    },
    undefined,
    () => {
      // Error: restore original color, no texture
      material.map = null
      if ("color" in material) {
        material.color.copy(originalColor)
      }
      material.needsUpdate = true
    }
  )
}

function applyColorMaterial(material: any, color: string): void {
  if (material.map) {
    material.map = null
  }

  if ("color" in material) {
    material.color.set(color)
    material.needsUpdate = true
  }
}

function ensureUVs(geometry: THREE.BufferGeometry) {
  if (!geometry || !geometry.attributes.position) return

  // If the GLB model lacks UV texture coordinates, we must generate them to wrap images
  if (!geometry.attributes.uv) {
    geometry.computeBoundingBox()
    const bbox = geometry.boundingBox
    if (!bbox) return

    const size = new THREE.Vector3()
    bbox.getSize(size)

    const positions = geometry.attributes.position.array
    const uvs = new Float32Array((positions.length / 3) * 2)

    for (let i = 0; i < positions.length; i += 3) {
      const x = positions[i]
      const y = positions[i + 1]
      const z = positions[i + 2]

      const u = (x - bbox.min.x) / (size.x || 1)
      const v = (y - bbox.min.y) / (size.y || 1) + (z - bbox.min.z) / (size.z || 1)

      uvs[(i / 3) * 2] = u
      uvs[(i / 3) * 2 + 1] = v
    }

    geometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2))
    ;(geometry.attributes.uv as THREE.BufferAttribute).needsUpdate = true
  }
}

function applyMeshAppearance(
  child: any,
  partColors: SeatCanvasProps["partColors"],
  textureLoader: THREE.TextureLoader
): void {
  if (!child.isMesh || !child.material) return

  if (child.geometry) {
    ensureUVs(child.geometry)
  }

  const meshName = String(child.name || "").toLowerCase()
  const targetPart = getMeshTargetPart(meshName)
  if (!targetPart) return

  ensureIndependentMaterials(child)
  const materials = getMeshMaterials(child)
  const targetColor = partColors[targetPart]
  const isTexture = isTextureSource(targetColor)

  for (const material of materials) {
    if (!material) continue

    if (isTexture) {
      applyTextureMaterial(material, textureLoader, targetColor)
    } else {
      applyColorMaterial(material, targetColor)
    }
  }
}

function SeatModel({ partColors }: { partColors: SeatCanvasProps["partColors"] }) {
  const { scene } = useGLTF("/models/Chair_v001.glb") as any
  const modelRef = useRef<THREE.Group>(null)
  const textureLoader = useMemo(() => new THREE.TextureLoader(), [])

  useEffect(() => {
    if (!scene) return

    scene.traverse((child: any) => applyMeshAppearance(child, partColors, textureLoader))
  }, [scene, partColors, textureLoader])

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
          {Array.from({ length: 9 }).map((_, index) => (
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
