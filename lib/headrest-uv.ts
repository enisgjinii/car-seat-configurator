import { BufferAttribute } from "three"
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js"

export async function createCenteredHeadrestUV(sourceImageUrl: string): Promise<string> {
  if (globalThis.window === undefined || globalThis.document === undefined) {
    return sourceImageUrl
  }

  const [{ default: Konva }, imageElement] = await Promise.all([
    import("konva"),
    loadImage(sourceImageUrl),
  ])

  const canvasSize = 1024
  const maxLogoSize = canvasSize * 0.45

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

  const scale = Math.min(maxLogoSize / imageElement.width, maxLogoSize / imageElement.height, 1)
  const drawWidth = imageElement.width * scale
  const drawHeight = imageElement.height * scale

  const konvaImage = new Konva.Image({
    image: imageElement,
    width: drawWidth,
    height: drawHeight,
    x: (canvasSize - drawWidth) / 2,
    y: (canvasSize - drawHeight) / 2,
  })

  layer.add(konvaImage)
  layer.draw()

  const dataUrl = stage.toDataURL({
    mimeType: "image/png",
    pixelRatio: 1,
  })

  stage.destroy()
  container.remove()

  return dataUrl
}

/**
 * Extracts UV wireframe from polySurface3 mesh and renders it using Konva.
 * Optionally overlays an applied texture image underneath the wireframe.
 */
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
    let minZ = Infinity,
      maxZ = -Infinity

    for (let i = 0; i < posArray.length; i += 3) {
      minX = Math.min(minX, posArray[i])
      maxX = Math.max(maxX, posArray[i])
      minY = Math.min(minY, posArray[i + 1])
      maxY = Math.max(maxY, posArray[i + 1])
      minZ = Math.min(minZ, posArray[i + 2])
      maxZ = Math.max(maxZ, posArray[i + 2])
    }

    const rangeX = maxX - minX || 1
    const rangeY = maxY - minY || 1
    const rangeZ = maxZ - minZ || 1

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
