import { BufferAttribute } from "three"
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js"

interface HeadrestArtworkPlacement {
  offsetX: number
  offsetY: number
  scale: number
}

const DEFAULT_HEADREST_ARTWORK_PLACEMENT: HeadrestArtworkPlacement = {
  offsetX: 0,
  offsetY: 0,
  scale: 1,
}

const HEADREST_UV_CANVAS_SIZE = 2048

// Derived from polySurface3.png (1024×1024). The headrest UV island lives on the right side of
// the texture, and the patch/logo area sits slightly below the island midpoint.
// Pixel coords from the 1024-px source image are doubled to map into the 2048-px UV canvas.
const HEADREST_PATCH_ZONE = {
  left: 1578 / HEADREST_UV_CANVAS_SIZE,
  top: 310 / HEADREST_UV_CANVAS_SIZE,
  width: 444 / HEADREST_UV_CANVAS_SIZE,
  height: 1018 / HEADREST_UV_CANVAS_SIZE,
  centerX: 0.5,
  centerY: 0.68,
  baseWidth: 0.52,
  baseHeight: 0.17,
  maxWidth: 0.72,
  maxHeight: 0.28,
  offsetTravelX: 0.14,
  offsetTravelY: 0.12,
} as const

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function configureHighQualityCanvasContext(ctx: CanvasRenderingContext2D): void {
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
}

function isNearWhitePixel(data: Uint8ClampedArray, pixelIndex: number): boolean {
  const offset = pixelIndex * 4
  const red = data[offset]
  const green = data[offset + 1]
  const blue = data[offset + 2]
  const alpha = data[offset + 3]

  return alpha > 0 && red > 240 && green > 240 && blue > 240
}

function removeNearWhiteEdgeBackground(imageData: ImageData): void {
  const { data, width, height } = imageData
  const visited = new Uint8Array(width * height)
  const queue: number[] = []

  const enqueue = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return

    const pixelIndex = y * width + x
    if (visited[pixelIndex]) return
    visited[pixelIndex] = 1

    if (!isNearWhitePixel(data, pixelIndex)) return

    queue.push(pixelIndex)
  }

  for (let x = 0; x < width; x += 1) {
    enqueue(x, 0)
    enqueue(x, height - 1)
  }

  for (let y = 0; y < height; y += 1) {
    enqueue(0, y)
    enqueue(width - 1, y)
  }

  while (queue.length > 0) {
    const pixelIndex = queue.pop()
    if (pixelIndex === undefined) continue

    const offset = pixelIndex * 4
    data[offset + 3] = 0

    const x = pixelIndex % width
    const y = Math.floor(pixelIndex / width)

    enqueue(x - 1, y)
    enqueue(x + 1, y)
    enqueue(x, y - 1)
    enqueue(x, y + 1)
  }
}

function resolveHeadrestArtworkLayout(
  canvasSize: number,
  artwork: HTMLCanvasElement,
  placement: HeadrestArtworkPlacement
): {
  drawWidth: number
  drawHeight: number
  x: number
  y: number
} {
  const patchLeft = canvasSize * HEADREST_PATCH_ZONE.left
  const patchTop = canvasSize * HEADREST_PATCH_ZONE.top
  const patchWidth = canvasSize * HEADREST_PATCH_ZONE.width
  const patchHeight = canvasSize * HEADREST_PATCH_ZONE.height
  const requestedScale = clamp(placement.scale, 0.25, 3)

  const targetWidth = clamp(
    patchWidth * HEADREST_PATCH_ZONE.baseWidth * requestedScale,
    canvasSize * 0.04,
    patchWidth * HEADREST_PATCH_ZONE.maxWidth
  )
  const targetHeight = clamp(
    patchHeight * HEADREST_PATCH_ZONE.baseHeight * requestedScale,
    canvasSize * 0.04,
    patchHeight * HEADREST_PATCH_ZONE.maxHeight
  )

  const rawScale = Math.min(
    targetWidth / Math.max(artwork.width, 1),
    targetHeight / Math.max(artwork.height, 1)
  )
  const artworkScale = clamp(rawScale, 0.05, 1.75)
  const drawWidth = artwork.width * artworkScale
  const drawHeight = artwork.height * artworkScale

  const desiredCenterX =
    patchLeft +
    patchWidth * HEADREST_PATCH_ZONE.centerX +
    placement.offsetX * patchWidth * HEADREST_PATCH_ZONE.offsetTravelX
  const desiredCenterY =
    patchTop +
    patchHeight * HEADREST_PATCH_ZONE.centerY -
    placement.offsetY * patchHeight * HEADREST_PATCH_ZONE.offsetTravelY

  const centerX = clamp(
    desiredCenterX,
    patchLeft + drawWidth / 2,
    patchLeft + patchWidth - drawWidth / 2
  )
  const centerY = clamp(
    desiredCenterY,
    patchTop + drawHeight / 2,
    patchTop + patchHeight - drawHeight / 2
  )

  return {
    drawWidth,
    drawHeight,
    x: centerX - drawWidth / 2,
    y: centerY - drawHeight / 2,
  }
}

function prepareArtworkCanvas(image: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = image.width
  canvas.height = image.height

  const ctx = canvas.getContext("2d")
  if (!ctx) return canvas
  configureHighQualityCanvasContext(ctx)

  ctx.drawImage(image, 0, 0)
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  removeNearWhiteEdgeBackground(imageData)
  const { data } = imageData

  let minX = canvas.width
  let minY = canvas.height
  let maxX = -1
  let maxY = -1

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] <= 10) continue

    const pixelIndex = i / 4
    const x = pixelIndex % canvas.width
    const y = Math.floor(pixelIndex / canvas.width)

    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }

  ctx.putImageData(imageData, 0, 0)

  if (maxX < minX || maxY < minY) {
    return canvas
  }

  const trimmedCanvas = document.createElement("canvas")
  trimmedCanvas.width = maxX - minX + 1
  trimmedCanvas.height = maxY - minY + 1

  const trimmedCtx = trimmedCanvas.getContext("2d")
  if (!trimmedCtx) return canvas
  configureHighQualityCanvasContext(trimmedCtx)

  trimmedCtx.drawImage(
    canvas,
    minX,
    minY,
    trimmedCanvas.width,
    trimmedCanvas.height,
    0,
    0,
    trimmedCanvas.width,
    trimmedCanvas.height
  )

  return trimmedCanvas
}

export async function createCenteredHeadrestUV(
  sourceImageUrl: string,
  placement: HeadrestArtworkPlacement = DEFAULT_HEADREST_ARTWORK_PLACEMENT
): Promise<string> {
  if (globalThis.window === undefined || globalThis.document === undefined) {
    return sourceImageUrl
  }

  const [{ default: Konva }, imageElement] = await Promise.all([
    import("konva"),
    loadImage(sourceImageUrl),
  ])

  const canvasSize = HEADREST_UV_CANVAS_SIZE
  const preparedArtwork = prepareArtworkCanvas(imageElement)
  const { drawWidth, drawHeight, x, y } = resolveHeadrestArtworkLayout(
    canvasSize,
    preparedArtwork,
    placement
  )

  const container = document.createElement("div")
  container.style.position = "fixed"
  container.style.left = "-99999px"
  container.style.top = "-99999px"
  container.style.width = `${canvasSize}px`
  container.style.height = `${canvasSize}px`
  container.style.pointerEvents = "none"
  document.body.append(container)

  let stage: InstanceType<typeof Konva.Stage> | null = null

  try {
    stage = new Konva.Stage({
      container,
      width: canvasSize,
      height: canvasSize,
    })

    const layer = new Konva.Layer()
    stage.add(layer)

    const konvaImage = new Konva.Image({
      image: preparedArtwork,
      width: drawWidth,
      height: drawHeight,
      x,
      y,
    })

    layer.add(konvaImage)
    layer.draw()

    const dataUrl = stage.toDataURL({
      mimeType: "image/png",
      pixelRatio: 1,
    })

    return dataUrl
  } finally {
    if (stage) stage.destroy()
    if (container.parentNode) container.remove()
  }
}

/**
 * Extracts UV wireframe from polySurface3 mesh and renders it using Konva.
 * Optionally overlays an applied texture image underneath the wireframe.
 */
// eslint-disable-next-line sonarjs/cognitive-complexity -- debug helper for inspecting headrest UVs
export async function extractHeadrestUVMap(
  gltfData: GLTF,
  appliedTextureUrl?: string
): Promise<string> {
  if (globalThis.window === undefined || globalThis.document === undefined) {
    console.warn("[extractHeadrestUVMap] Not in browser context")
    return ""
  }

  const { default: Konva } = await import("konva")

  // Find the headrest mesh
  let headrestMesh: any = null
  const meshNames: string[] = []
  gltfData.scene.traverse((child: any) => {
    if (!child.isMesh) return
    meshNames.push(child.name || "unnamed")
    const name = String(child.name || "").toLowerCase()
    if (name.includes("plysurface3") || name.includes("polysurface3")) {
      console.log(`[extractHeadrestUVMap] Found headrest mesh: ${child.name}`)
      headrestMesh = child
    }
  })

  if (!headrestMesh?.geometry) {
    console.warn(
      `[extractHeadrestUVMap] Headrest mesh not found. Available meshes: ${meshNames.join(", ")}`
    )
    return ""
  }

  let uvAttribute = headrestMesh.geometry.getAttribute("uv")

  // If no UV attribute exists, generate one using planar projection
  if (!uvAttribute) {
    console.warn("[extractHeadrestUVMap] UV attribute not found, generating planar UVs...")

    const positions = headrestMesh.geometry.getAttribute("position")
    if (!positions) {
      console.warn("[extractHeadrestUVMap] No position attribute found")
      return ""
    }

    // Compute bounding box to normalize UVs
    const posArray = positions.array as Float32Array
    let minX = Infinity,
      maxX = -Infinity
    let minY = Infinity,
      maxY = -Infinity

    for (let i = 0; i < posArray.length; i += 3) {
      minX = Math.min(minX, posArray[i])
      maxX = Math.max(maxX, posArray[i])
      minY = Math.min(minY, posArray[i + 1])
      maxY = Math.max(maxY, posArray[i + 1])
    }

    const rangeX = maxX - minX || 1
    const rangeY = maxY - minY || 1

    // Create UV array using X and Y as U and V (front-facing planar projection)
    const uvArray = new Float32Array(positions.count * 2)
    for (let i = 0; i < positions.count; i++) {
      const x = posArray[i * 3]
      const y = posArray[i * 3 + 1]

      uvArray[i * 2] = (x - minX) / rangeX
      uvArray[i * 2 + 1] = (y - minY) / rangeY
    }

    const newUVAttribute = new BufferAttribute(uvArray, 2)
    headrestMesh.geometry.setAttribute("uv", newUVAttribute)
    uvAttribute = newUVAttribute
    console.log("[extractHeadrestUVMap] Generated planar UVs successfully")
  }

  const index = headrestMesh.geometry.index
  const canvasSize = 512

  const container = document.createElement("div")
  container.style.position = "fixed"
  container.style.left = "-99999px"
  container.style.top = "-99999px"
  container.style.width = `${canvasSize}px`
  container.style.height = `${canvasSize}px`
  container.style.pointerEvents = "none"
  document.body.append(container)

  const stage = new Konva.Stage({
    container,
    width: canvasSize,
    height: canvasSize,
  })

  const layer = new Konva.Layer()
  stage.add(layer)

  // Background
  layer.add(
    new Konva.Rect({
      x: 0,
      y: 0,
      width: canvasSize,
      height: canvasSize,
      fill: "#1a1a1a",
    })
  )

  // Overlay applied texture if provided
  if (appliedTextureUrl) {
    try {
      const textureImg = await loadImage(appliedTextureUrl)
      layer.add(
        new Konva.Image({
          image: textureImg,
          x: 0,
          y: 0,
          width: canvasSize,
          height: canvasSize,
          opacity: 0.5,
        })
      )
    } catch {
      // Ignore texture load failure, just show wireframe
    }
  }

  // Draw UV triangles as wireframe
  const faceCount = index ? index.count / 3 : uvAttribute.count / 3

  for (let i = 0; i < faceCount; i++) {
    const indices = index
      ? [index.getX(i * 3), index.getX(i * 3 + 1), index.getX(i * 3 + 2)]
      : [i * 3, i * 3 + 1, i * 3 + 2]

    const points: number[] = []
    for (const idx of indices) {
      const u = uvAttribute.getX(idx)
      const v = uvAttribute.getY(idx)
      points.push(u * canvasSize, (1 - v) * canvasSize)
    }

    layer.add(
      new Konva.Line({
        points,
        closed: true,
        stroke: "#00ff88",
        strokeWidth: 0.5,
        opacity: 0.8,
      })
    )
  }

  layer.draw()

  const dataUrl = stage.toDataURL({ mimeType: "image/png", pixelRatio: 1 })

  stage.destroy()
  container.remove()

  return dataUrl
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new globalThis.Image()
    image.crossOrigin = "anonymous"
    image.addEventListener("load", () => resolve(image), { once: true })
    image.addEventListener(
      "error",
      () => reject(new Error("Failed to load image for UV map generation")),
      { once: true }
    )
    image.src = src
  })
}
