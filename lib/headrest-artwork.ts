import * as THREE from "three"

import type { HeadrestDecalSettings } from "@/hooks/use-seat-configurator"
import { createCenteredHeadrestUV } from "@/lib/headrest-uv"

const COMPOSITE_SIZE = 2048
const BASE_TEXTURE_REPEAT = 10

function configureHighQualityCanvasContext(ctx: CanvasRenderingContext2D): void {
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = "anonymous"
    const handleLoad = () => resolve(image)
    const handleError = () => reject(new Error(`Could not load image: ${source}`))
    image.addEventListener("load", handleLoad, { once: true })
    image.addEventListener("error", handleError, { once: true })
    image.src = source
  })
}

function drawTiledBase(ctx: CanvasRenderingContext2D, image: HTMLImageElement, size: number): void {
  const tileWidth = size / BASE_TEXTURE_REPEAT
  const tileHeight = size / BASE_TEXTURE_REPEAT

  for (let row = 0; row < BASE_TEXTURE_REPEAT; row += 1) {
    for (let column = 0; column < BASE_TEXTURE_REPEAT; column += 1) {
      ctx.drawImage(image, column * tileWidth, row * tileHeight, tileWidth, tileHeight)
    }
  }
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

function removeNearWhiteBackground(image: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = image.width
  canvas.height = image.height

  const ctx = canvas.getContext("2d")
  if (!ctx) return canvas
  configureHighQualityCanvasContext(ctx)

  ctx.drawImage(image, 0, 0)
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  removeNearWhiteEdgeBackground(imageData)
  ctx.putImageData(imageData, 0, 0)
  return canvas
}

export function getHeadrestArtworkSource(settings: HeadrestDecalSettings): string | null {
  const trimmed = settings.imageUrl?.trim()
  return trimmed || null
}

export async function buildHeadrestCompositeTexture(
  baseAppearance: string,
  settings: HeadrestDecalSettings,
  maxAnisotropy: number
): Promise<THREE.CanvasTexture | null> {
  const artworkSource = getHeadrestArtworkSource(settings)
  if (!artworkSource) return null

  const canvas = document.createElement("canvas")
  canvas.width = COMPOSITE_SIZE
  canvas.height = COMPOSITE_SIZE

  const ctx = canvas.getContext("2d")
  if (!ctx) {
    return null
  }
  configureHighQualityCanvasContext(ctx)

  if (baseAppearance.startsWith("#")) {
    ctx.fillStyle = baseAppearance
    ctx.fillRect(0, 0, COMPOSITE_SIZE, COMPOSITE_SIZE)
  } else {
    const baseImage = await loadImage(baseAppearance)
    drawTiledBase(ctx, baseImage, COMPOSITE_SIZE)
  }

  const centeredArtworkSource = await createCenteredHeadrestUV(artworkSource, settings)
  const artworkImage = await loadImage(centeredArtworkSource)
  const processedArtwork = removeNearWhiteBackground(artworkImage)
  ctx.drawImage(processedArtwork, 0, 0, COMPOSITE_SIZE, COMPOSITE_SIZE)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.flipY = false
  texture.anisotropy = maxAnisotropy
  texture.minFilter = THREE.LinearMipmapLinearFilter
  texture.magFilter = THREE.LinearFilter
  texture.wrapS = THREE.ClampToEdgeWrapping
  texture.wrapT = THREE.ClampToEdgeWrapping
  texture.needsUpdate = true

  return texture
}
