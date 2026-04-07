"use client"

import { Html, OrbitControls, Stage, useGLTF } from "@react-three/drei"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import {
  forwardRef,
  memo,
  Suspense,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
} from "react"
import * as THREE from "three"

const DRACO_DECODER_PATH = "/draco/"

import type { HeadrestDecalSettings } from "@/hooks/use-seat-configurator"
import { useSecureModelUrl } from "@/hooks/use-secure-model-url"
import { buildHeadrestCompositeTexture, getHeadrestArtworkSource } from "@/lib/headrest-artwork"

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
  cameraFit?: number
  orbitTargetYOffset?: number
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

  // Headrest patch mesh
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

function shouldUseHeadrestUvMapping(textureSource: string): boolean {
  // Keep UV mapping for custom uploaded/generated headrest artwork only.
  // Catalog material textures should stay tiled like other seat parts.
  return textureSource.startsWith("data:image") || textureSource.startsWith("blob:")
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

function disposeGeneratedHeadrestTexture(texture: any): void {
  if (texture?.userData?.generatedHeadrestComposite && texture.dispose) {
    texture.dispose()
  }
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
 * Apply a texture either as tiled fabric or as direct UV-mapped artwork.
 */
function applyTextureMaterial(
  material: any,
  textureLoader: THREE.TextureLoader,
  textureSource: string,
  maxAnisotropy: number,
  mappingMode: "tiled" | "uv" = "tiled"
): void {
  material.userData = material.userData || {}
  const appearanceKey = `texture:${mappingMode}:${textureSource}`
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

      const useUvMap = mappingMode === "uv"
      texture.flipY = !useUvMap
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = maxAnisotropy
      texture.minFilter = THREE.LinearMipmapLinearFilter
      texture.magFilter = THREE.LinearFilter
      texture.wrapS = useUvMap ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping
      texture.wrapT = useUvMap ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping
      texture.repeat.set(1, 1)
      texture.offset.set(0, 0)

      if (!useUvMap) {
        texture.repeat.set(10, 10)
      }

      texture.needsUpdate = true

      disposeGeneratedHeadrestTexture(material.map)
      material.map = texture
      material.bumpMap = useUvMap ? null : texture
      material.bumpScale = useUvMap ? 0 : 0.05
      material.roughness = useUvMap ? 0.75 : 0.85
      material.metalness = useUvMap ? 0.05 : 0.1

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

      disposeGeneratedHeadrestTexture(material.map)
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
    disposeGeneratedHeadrestTexture(material.map)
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

function applyHeadrestArtworkMaterial(
  material: any,
  baseAppearance: string,
  headrestDecalSettings: HeadrestDecalSettings,
  maxAnisotropy: number
): void {
  material.userData = material.userData || {}
  const artworkSource = getHeadrestArtworkSource(headrestDecalSettings)
  if (!artworkSource) return

  const appearanceKey = `headrest:${baseAppearance}:${artworkSource}:${headrestDecalSettings.offsetX}:${headrestDecalSettings.offsetY}:${headrestDecalSettings.scale}`
  if (material.userData.appearanceKey === appearanceKey && material.map) {
    return
  }
  material.userData.appearanceKey = appearanceKey

  const requestId = (material.userData.textureRequestId ?? 0) + 1
  material.userData.textureRequestId = requestId

  const originalColor =
    "color" in material ? (material.color as THREE.Color).clone() : new THREE.Color("#f5f5f5")

  buildHeadrestCompositeTexture(baseAppearance, headrestDecalSettings, maxAnisotropy)
    .then((texture) => {
      if (!texture || material.userData?.textureRequestId !== requestId) return

      texture.userData = { ...texture.userData, generatedHeadrestComposite: true }

      disposeGeneratedHeadrestTexture(material.map)
      material.map = texture
      material.bumpMap = null
      material.bumpScale = 0
      material.roughness = 0.8
      material.metalness = 0.05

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
    })
    .catch(() => {
      if (material.userData?.textureRequestId !== requestId) return

      disposeGeneratedHeadrestTexture(material.map)
      material.map = null
      if ("color" in material) {
        material.color.copy(originalColor)
      }
      material.needsUpdate = true
    })
}

/**
 * Apply color/texture appearance to mapped meshes.
 * Headrest artwork is baked into the headrest texture so it reads as part of the material.
 */
function applyMeshAppearance(
  child: any,
  partColors: SeatCanvasProps["partColors"],
  textureLoader: THREE.TextureLoader,
  maxAnisotropy: number,
  headrestDecalSettings: HeadrestDecalSettings
): void {
  if (!child.isMesh || !child.material) return

  const meshName = String(child.name || "").toLowerCase()
  const targetPart = getMeshTargetPart(meshName)
  if (!targetPart) return

  ensureIndependentMaterials(child)
  const materials = getMeshMaterials(child)
  const targetColor = partColors[targetPart]
  const headrestArtworkSource =
    targetPart === "head" ? getHeadrestArtworkSource(headrestDecalSettings) : null
  const isTexture = isTextureSource(targetColor)
  const mappingMode: "tiled" | "uv" =
    targetPart === "head" && shouldUseHeadrestUvMapping(targetColor) ? "uv" : "tiled"

  for (const material of materials) {
    if (!material) continue

    if (targetPart === "head" && headrestArtworkSource) {
      applyHeadrestArtworkMaterial(material, targetColor, headrestDecalSettings, maxAnisotropy)
      continue
    }

    if (isTexture) {
      applyTextureMaterial(material, textureLoader, targetColor, maxAnisotropy, mappingMode)
    } else {
      applyColorMaterial(material, targetColor)
    }
  }
}

// ─── Main seat model ────────────────────────────────────────────────────
function SeatModel({
  partColors,
  headrestDecalSettings,
  modelUrl,
}: {
  partColors: SeatCanvasProps["partColors"]
  headrestDecalSettings: HeadrestDecalSettings
  modelUrl: string
}) {
  const { scene: loadedScene } = useGLTF(modelUrl, DRACO_DECODER_PATH) as any
  const scene = useMemo(() => loadedScene.clone(true), [loadedScene])
  const { gl } = useThree()
  const modelRef = useRef<THREE.Group>(null)
  const textureLoader = useMemo(() => new THREE.TextureLoader(), [])
  const maxAnisotropy = useMemo(() => {
    const max = gl.capabilities.getMaxAnisotropy?.() ?? 1
    return Math.max(1, Math.min(16, max))
  }, [gl])

  const previousPartColorsRef = useRef(partColors)

  useEffect(() => {
    return () => {
      scene.traverse((child: any) => {
        if (!child.isMesh || !child.material) return

        const materials = getMeshMaterials(child)
        for (const material of materials) {
          if (!material) continue
          disposeGeneratedHeadrestTexture(material.map)
          material.dispose?.()
        }
      })
    }
  }, [scene])

  // ── Smooth color crossfade animation ──
  useFrame(() => {
    const now = performance.now()

    // eslint-disable-next-line sonarjs/cognitive-complexity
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
    for (const part of Object.keys(partColors) as MeshTargetPart[]) {
      if (previousPartColors[part] !== partColors[part]) {
        changedParts.add(part)
      }
    }

    scene.traverse((child: any) => {
      if (child.isMesh) {
        const n = String(child.name || "").toLowerCase()

        const targetPart = getMeshTargetPart(n)
        if (targetPart && changedParts.has(targetPart)) {
          ensureIndependentMaterials(child)
          triggerColorCrossfade(child as THREE.Mesh)
        }
      }

      applyMeshAppearance(child, partColors, textureLoader, maxAnisotropy, headrestDecalSettings)
    })

    previousPartColorsRef.current = partColors
  }, [scene, partColors, textureLoader, maxAnisotropy, headrestDecalSettings])

  return (
    <group>
      <primitive object={scene} ref={modelRef} />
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

  const captureScreenshotDataUrl = useCallback(() => {
    const webp = gl.domElement.toDataURL("image/webp", 0.82)
    if (webp.startsWith("data:image/webp")) {
      return webp
    }

    const jpeg = gl.domElement.toDataURL("image/jpeg", 0.86)
    if (jpeg.startsWith("data:image/jpeg")) {
      return jpeg
    }

    return gl.domElement.toDataURL("image/png")
  }, [gl])

  const captureScreenshots = useCallback(async (): Promise<string[]> => {
    const screenshots: string[] = []

    // Store original camera state
    const originalPosition = camera.position.clone()
    const originalQuaternion = camera.quaternion.clone()

    // Define rotation angles around Y axis (horizontal orbit) to capture multiple views
    const yRotations = [0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2]
    const radius = originalPosition.length() || 150
    const height = originalPosition.y || 30

    for (const angle of yRotations) {
      camera.position.set(Math.sin(angle) * radius, height, Math.cos(angle) * radius)
      camera.lookAt(0, height * 0.5, 0)
      camera.updateMatrixWorld()

      gl.render(scene, camera)

      try {
        const dataUrl = captureScreenshotDataUrl()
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
  }, [camera, captureScreenshotDataUrl, gl, scene])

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

export const SeatCanvas = memo(
  forwardRef<SeatCanvasRef, SeatCanvasProps>(
    (
      {
        partColors,
        headrestDecalSettings,
        activePart,
        seatSelection,
        cameraFit = 1.2,
        orbitTargetYOffset = 3,
      },
      ref
    ) => {
      const captureRef = useRef<(() => Promise<string[]>) | null>(null)
      const { modelUrl } = useSecureModelUrl("chair")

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
            gl={{
              preserveDrawingBuffer: true,
              powerPreference: "high-performance",
              antialias: true,
            }}
            performance={{ min: 0.5 }}
            style={{ position: "relative", zIndex: 0 }}
          >
            {/* Stage handles lighting and smooth camera animation */}
            <Suspense
              fallback={
                <Html center>
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 8,
                      userSelect: "none",
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        border: "2.5px solid #e0e0e0",
                        borderTopColor: "#1a1a1a",
                        borderRadius: "50%",
                        animation: "spin 0.8s linear infinite",
                      }}
                    />
                    <span
                      style={{
                        color: "#aaa",
                        fontSize: "0.65rem",
                        letterSpacing: "0.14em",
                        textTransform: "uppercase",
                      }}
                    >
                      Loading model…
                    </span>
                    <style>{`@keyframes spin { to { transform: rotate(360deg) } }`}</style>
                  </div>
                </Html>
              }
            >
              {modelUrl && (
                <Stage environment="city" intensity={0.6} adjustCamera={cameraFit}>
                  <SeatModel
                    partColors={partColors}
                    headrestDecalSettings={headrestDecalSettings}
                    modelUrl={modelUrl}
                  />
                </Stage>
              )}
            </Suspense>
            <OrbitTargetOffset yOffset={orbitTargetYOffset} />
            <ScreenshotHandler onReady={(captureFunc) => (captureRef.current = captureFunc)} />
          </Canvas>
        </div>
      )
    }
  )
)

SeatCanvas.displayName = "SeatCanvas"
