"use client"

import { Decal, OrbitControls, Stage, useGLTF, useTexture } from "@react-three/drei"
import { Canvas, createPortal, useFrame, useThree } from "@react-three/fiber"
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react"
import * as THREE from "three"

import type { HeadrestDecalSettings } from "@/hooks/use-seat-configurator"

// Preload the model to avoid pop-in
useGLTF.preload("/models/Chair.glb")

interface SeatCanvasProps {
  activePart: string
  partColors: {
    center: string
    side: string
    thread: string
    head: string
  }
  headrestDecalSettings: HeadrestDecalSettings
  seatSelection: string
}

export interface SeatCanvasRef {
  captureScreenshots: () => Promise<string[]>
}

type MeshTargetPart = "side" | "center" | "head" | "thread"

function getMeshTargetPart(meshName: string): MeshTargetPart | null {
  if (
    meshName.includes("plysurface1") ||
    meshName.includes("polysurface1") ||
    meshName.includes("plysurface4") ||
    meshName.includes("polysurface4")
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

  // Headrest uses surface3 (patch) and surface5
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

// ─── Smooth color crossfade duration (ms) ───────────────────────────────
const CROSSFADE_DURATION = 850

function easeOutCubic(x: number): number {
  return 1 - Math.pow(1 - x, 3)
}

/**
 * Store the current color as "from" and mark the start time so useFrame
 * can lerp from old → new color over CROSSFADE_DURATION.
 */
function triggerColorCrossfade(child: THREE.Mesh): void {
  const mats = getMeshMaterials(child)
  for (const mat of mats) {
    if (!mat) continue
    mat.userData = mat.userData || {}
    if (mat.userData.baseOpacity === undefined) {
      mat.userData.baseOpacity = mat.opacity ?? 1
    }
    if (mat.userData.baseTransparent === undefined) {
      mat.userData.baseTransparent = mat.transparent ?? false
    }
    if (!("color" in mat)) continue
    mat.userData.fadeFromColor = (mat.color as THREE.Color).clone()
    mat.userData.fadeStart = performance.now()
  }
}

/**
 * Apply a tiled fabric texture to non-headrest parts (side, center).
 */
function applyTextureMaterial(
  material: any,
  textureLoader: THREE.TextureLoader,
  textureSource: string,
  maxAnisotropy: number
): void {
  material.userData = material.userData || {}
  const appearanceKey = `texture:${textureSource}`
  if (material.userData.appearanceKey === appearanceKey && material.map) {
    return
  }
  material.userData.appearanceKey = appearanceKey

  const requestId = (material.userData.textureRequestId ?? 0) + 1
  material.userData.textureRequestId = requestId

  const originalColor =
    "color" in material ? (material.color as THREE.Color).clone() : new THREE.Color("#f5f5f5")

  textureLoader.load(
    textureSource,
    (texture) => {
      if (material.userData?.textureRequestId !== requestId) return

      texture.flipY = true
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = maxAnisotropy
      texture.minFilter = THREE.LinearMipmapLinearFilter
      texture.magFilter = THREE.LinearFilter
      texture.wrapS = THREE.RepeatWrapping
      texture.wrapT = THREE.RepeatWrapping
      texture.repeat.set(10, 10)
      texture.needsUpdate = true

      material.map = texture
      material.bumpMap = texture
      material.bumpScale = 0.05
      material.roughness = 0.85
      material.metalness = 0.1

      const targetOpacity = material.userData.baseOpacity ?? material.opacity ?? 1
      const fromOpacity = Math.max(0.12, Math.min(0.28, targetOpacity * 0.28))
      material.transparent = true
      material.opacity = fromOpacity
      material.userData.textureFadeStart = performance.now()
      material.userData.textureFadeFromOpacity = fromOpacity
      material.userData.textureFadeTargetOpacity = targetOpacity

      if ("color" in material) {
        material.color.setRGB(0.55, 0.55, 0.55)
        material.userData.textureFadeFromColorScalar = 0.55
      }
      material.needsUpdate = true
    },
    undefined,
    () => {
      if (material.userData?.textureRequestId !== requestId) return

      material.map = null
      if ("color" in material) {
        material.color.copy(originalColor)
      }
      material.needsUpdate = true
    }
  )
}

function applyColorMaterial(material: any, color: string): void {
  material.userData = material.userData || {}
  const targetColor = new THREE.Color(color)
  const appearanceKey = `color:${targetColor.getHexString()}`
  if (material.userData.appearanceKey === appearanceKey && !material.map) {
    return
  }
  material.userData.appearanceKey = appearanceKey

  if (material.map) {
    material.map = null
  }
  if (material.bumpMap) {
    material.bumpMap = null
  }

  if (material.userData?.textureFadeStart !== undefined) {
    delete material.userData.textureFadeStart
    delete material.userData.textureFadeFromOpacity
    delete material.userData.textureFadeTargetOpacity
    delete material.userData.textureFadeFromColorScalar
  }

  const baseOpacity = material.userData?.baseOpacity ?? 1
  const baseTransparent = material.userData?.baseTransparent ?? false
  material.opacity = baseOpacity
  material.transparent = baseTransparent

  if ("color" in material) {
    // If a crossfade is active, set the target so the useFrame loop lerps to it.
    // Otherwise snap immediately (first render / no animation needed).
    if (typeof material.userData?.fadeStart === "number") {
      material.userData.fadeTargetColor = targetColor
    } else {
      material.color.copy(targetColor)
    }
    material.needsUpdate = true
  }
}

/**
 * Apply appearance to all meshes EXCEPT polySurface3 headrest patch when a decal image is active.
 * polySurface3 keeps its base color and the decal is projected on top separately.
 */
function applyMeshAppearance(
  child: any,
  partColors: SeatCanvasProps["partColors"],
  textureLoader: THREE.TextureLoader,
  maxAnisotropy: number,
  hasHeadrestDecal: boolean
): void {
  if (!child.isMesh || !child.material) return

  const meshName = String(child.name || "").toLowerCase()
  const targetPart = getMeshTargetPart(meshName)
  if (!targetPart) return

  // Skip texture-mapping polySurface3 when a decal is active — the Decal handles it
  const isPolySurface3 = meshName.includes("plysurface3") || meshName.includes("polysurface3")
  if (isPolySurface3 && hasHeadrestDecal) {
    // Just apply the base head color so the mesh stays visible
    ensureIndependentMaterials(child)
    for (const mat of getMeshMaterials(child)) {
      if (!mat) continue
      applyColorMaterial(mat, partColors.head.startsWith("#") ? partColors.head : "#f5f5f5")
    }
    return
  }

  ensureIndependentMaterials(child)
  const materials = getMeshMaterials(child)
  const targetColor = partColors[targetPart]
  const isTexture = isTextureSource(targetColor)

  for (const material of materials) {
    if (!material) continue

    if (isTexture) {
      applyTextureMaterial(material, textureLoader, targetColor, maxAnisotropy)
    } else {
      applyColorMaterial(material, targetColor)
    }
  }
}

// ─── Headrest Decal component ───────────────────────────────────────────
// Projects the user's image onto polySurface3 as a real Three.js decal.
// Uses createPortal to render inside the mesh's coordinate space, which ensures
// correct positioning regardless of Stage / scene-graph transforms.
function HeadrestDecal({
  meshRef,
  imageUrl,
  settings,
}: {
  meshRef: React.MutableRefObject<THREE.Mesh>
  imageUrl: string
  settings: HeadrestDecalSettings
}) {
  const texture = useTexture(imageUrl)
  const mesh = meshRef.current

  // Configure texture for high quality
  useEffect(() => {
    if (!texture) return
    texture.colorSpace = THREE.SRGBColorSpace
    texture.minFilter = THREE.LinearMipmapLinearFilter
    texture.magFilter = THREE.LinearFilter
    texture.needsUpdate = true
  }, [texture])

  // Compute decal position in mesh-LOCAL geometry space.
  // Because the Decal is portaled into the mesh, these coords are relative
  // to the geometry's own bounding box — no world-space conversion needed.
  const { position, orientation, size } = useMemo(() => {
    if (!mesh)
      return {
        position: new THREE.Vector3(),
        orientation: new THREE.Euler(),
        size: new THREE.Vector3(1, 1, 1),
      }

    const geo = mesh.geometry
    if (!geo.boundingBox) geo.computeBoundingBox()
    const bb = geo.boundingBox!

    const meshSize = new THREE.Vector3()
    bb.getSize(meshSize)
    const center = new THREE.Vector3()
    bb.getCenter(center)

    // User-controllable offsets (proportional to mesh dimensions)
    center.x += settings.offsetX * meshSize.x
    center.y += settings.offsetY * meshSize.y
    // Sit just on the front surface
    center.z = bb.max.z + 0.001

    // Project along Z (outward from the headrest surface)
    const euler = new THREE.Euler(0, 0, 0)

    // Patch size relative to the smaller mesh dimension
    const baseScale = Math.min(meshSize.x, meshSize.y) * 0.5
    const s = baseScale * THREE.MathUtils.clamp(settings.scale, 0.5, 3)

    // Shallow depth — thin projection wraps front surface only
    const depth = meshSize.z * 0.5

    return {
      position: center,
      orientation: euler,
      size: new THREE.Vector3(s, s, depth),
    }
  }, [mesh, settings])

  if (!texture || !mesh) return null

  // Portal the <Decal> into the target mesh so it inherits the mesh's
  // coordinate space.  drei's Decal then finds the mesh as its parent and
  // DecalGeometry projects correctly regardless of Stage transforms.
  return createPortal(
    <Decal
      position={position}
      rotation={orientation}
      scale={size}
      map={texture}
      depthTest
      polygonOffsetFactor={-4}
    >
      <meshStandardMaterial
        map={texture}
        transparent
        polygonOffset
        polygonOffsetFactor={-4}
        roughness={0.5}
        metalness={0}
        toneMapped={false}
      />
    </Decal>,
    mesh
  )
}

// ─── Main seat model ────────────────────────────────────────────────────
function SeatModel({
  partColors,
  headrestDecalSettings,
}: {
  partColors: SeatCanvasProps["partColors"]
  headrestDecalSettings: HeadrestDecalSettings
}) {
  const { scene: loadedScene } = useGLTF("/models/Chair.glb") as any
  const scene = useMemo(() => loadedScene.clone(true), [loadedScene])
  const { gl } = useThree()
  const modelRef = useRef<THREE.Group>(null)
  const textureLoader = useMemo(() => new THREE.TextureLoader(), [])
  const maxAnisotropy = useMemo(() => {
    const max = gl.capabilities.getMaxAnisotropy?.() ?? 1
    return Math.max(1, Math.min(16, max))
  }, [gl])

  // Track polySurface3 mesh ref for the Decal
  const headrestMeshRef = useRef<THREE.Mesh>(null!)
  const [headrestMeshReady, setHeadrestMeshReady] = useState(false)
  const previousPartColorsRef = useRef(partColors)

  // Determine if the head color is a decal image vs plain color
  const headIsImage = isTextureSource(partColors.head)

  // ── Smooth color crossfade animation ──
  useFrame(() => {
    const now = performance.now()

    scene.traverse((child: any) => {
      if (!child.isMesh) return

      const materials = getMeshMaterials(child)
      for (const mat of materials) {
        if (!mat) continue

        const textureFadeStart = mat.userData?.textureFadeStart
        if (typeof textureFadeStart === "number") {
          const elapsedTextureFade = now - textureFadeStart
          const textureT = Math.min(elapsedTextureFade / CROSSFADE_DURATION, 1)
          const easedTextureT = easeOutCubic(textureT)
          const fromOpacity = mat.userData?.textureFadeFromOpacity ?? 1
          const targetOpacity = mat.userData?.textureFadeTargetOpacity ?? 1

          mat.opacity = THREE.MathUtils.lerp(fromOpacity, targetOpacity, easedTextureT)

          if ("color" in mat) {
            const fromScalar = mat.userData?.textureFadeFromColorScalar ?? 1
            const brightness = THREE.MathUtils.lerp(fromScalar, 1, easedTextureT)
            mat.color.setRGB(brightness, brightness, brightness)
          }

          mat.needsUpdate = true

          if (textureT >= 1) {
            mat.opacity = targetOpacity
            delete mat.userData.textureFadeStart
            delete mat.userData.textureFadeFromOpacity
            delete mat.userData.textureFadeTargetOpacity
            delete mat.userData.textureFadeFromColorScalar

            const baseTransparent = mat.userData?.baseTransparent ?? false
            if (targetOpacity >= 1 && !baseTransparent) {
              mat.transparent = false
            }
            mat.needsUpdate = true
          }
        }

        if (!("color" in mat)) continue

        const fadeStart = mat.userData?.fadeStart
        if (typeof fadeStart !== "number") continue

        const elapsed = now - fadeStart
        const t = Math.min(elapsed / CROSSFADE_DURATION, 1)
        const eased = easeOutCubic(t)

        const fromColor = mat.userData.fadeFromColor as THREE.Color | undefined
        const targetColor = mat.userData.fadeTargetColor as THREE.Color | undefined

        if (fromColor && targetColor) {
          mat.color.copy(fromColor).lerp(targetColor, eased)
          mat.needsUpdate = true
        }

        if (t >= 1) {
          if (targetColor) mat.color.copy(targetColor)
          delete mat.userData.fadeStart
          delete mat.userData.fadeFromColor
          delete mat.userData.fadeTargetColor
          mat.needsUpdate = true
        }
      }
    })
  })

  useEffect(() => {
    if (!scene) return

    const previousPartColors = previousPartColorsRef.current
    const changedParts = new Set<MeshTargetPart>()
    ;(Object.keys(partColors) as MeshTargetPart[]).forEach((part) => {
      if (previousPartColors[part] !== partColors[part]) {
        changedParts.add(part)
      }
    })

    let found = false
    scene.traverse((child: any) => {
      // Find polySurface3 for decal target
      if (child.isMesh) {
        const n = String(child.name || "").toLowerCase()
        if (n.includes("plysurface3") || n.includes("polysurface3")) {
          headrestMeshRef.current = child as THREE.Mesh
          found = true
        }

        const targetPart = getMeshTargetPart(n)
        if (targetPart && changedParts.has(targetPart)) {
          ensureIndependentMaterials(child)
          triggerColorCrossfade(child as THREE.Mesh)
        }
      }

      applyMeshAppearance(child, partColors, textureLoader, maxAnisotropy, headIsImage)
    })

    setHeadrestMeshReady(found)
    previousPartColorsRef.current = partColors
  }, [scene, partColors, textureLoader, maxAnisotropy, headIsImage])

  return (
    <group>
      <primitive object={scene} ref={modelRef} />
      {headrestMeshReady && headIsImage && (
        <HeadrestDecal
          meshRef={headrestMeshRef}
          imageUrl={partColors.head}
          settings={headrestDecalSettings}
        />
      )}
    </group>
  )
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

// ─── Vertical offset for OrbitControls ──────────────────────────────────
// Stage's adjustCamera handles the smooth zoom-in animation.  This component
// nudges the orbit target upward so the model visually sits above the bottom
// UI bar, without fighting Stage's own camera work.
function OrbitTargetOffset({ yOffset }: { yOffset?: number }) {
  const { scene } = useThree()
  const controlsRef = useRef<any>(null)

  useEffect(() => {
    // After Stage has framed, compute the model center and shift the target up
    const timer = setTimeout(() => {
      const box = new THREE.Box3().setFromObject(scene)
      if (box.isEmpty()) return
      const center = new THREE.Vector3()
      box.getCenter(center)

      const controls = controlsRef.current
      if (controls) {
        controls.target.set(center.x, center.y + (yOffset ?? 3), center.z)
        controls.update()
      }
    }, 300) // After Stage's adjustCamera animation settles

    return () => clearTimeout(timer)
  }, [scene, yOffset])

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      minPolarAngle={0}
      maxPolarAngle={Math.PI / 1.5}
      enablePan={false}
    />
  )
}

export const SeatCanvas = forwardRef<SeatCanvasRef, SeatCanvasProps>(
  ({ partColors, headrestDecalSettings, activePart, seatSelection }, ref) => {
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
      <div className="relative h-full w-full overflow-hidden bg-gray-100">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 50, position: [0, 0, 150] }}
          gl={{ preserveDrawingBuffer: true }}
          style={{ position: "relative", zIndex: 0 }}
        >
          {/* Stage handles lighting and smooth camera animation */}
          <Stage environment="city" intensity={0.6} adjustCamera={1.2}>
            <SeatModel partColors={partColors} headrestDecalSettings={headrestDecalSettings} />
          </Stage>
          <OrbitTargetOffset yOffset={3} />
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
