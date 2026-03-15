import * as THREE from "three"

import type { HeadrestDecalSettings } from "@/hooks/use-seat-configurator"
import { createCenteredHeadrestUV } from "@/lib/headrest-uv"

const COMPOSITE_SIZE = 1024
const BASE_TEXTURE_REPEAT = 10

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

function removeNearWhiteBackground(image: HTMLImageElement): HTMLCanvasElement {
  const canvas = document.createElement("canvas")
  canvas.width = image.width
  canvas.height = image.height

  const ctx = canvas.getContext("2d")
  if (!ctx) return canvas

  ctx.drawImage(image, 0, 0)
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const { data } = imageData

  for (let i = 0; i < data.length; i += 4) {
    const red = data[i]
    const green = data[i + 1]
    const blue = data[i + 2]
    const alpha = data[i + 3]

    if (alpha === 0) continue

    const isNearWhite = red > 240 && green > 240 && blue > 240
    if (isNearWhite) {
      data[i + 3] = 0
    }
  }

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
