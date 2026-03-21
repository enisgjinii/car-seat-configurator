import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextResponse } from "next/server"

import { getSetting } from "@/lib/db"

function createSeededRandom(seedSource: string) {
  let seed = 0

  for (const char of seedSource) {
    seed = (seed * 31 + (char.codePointAt(0) ?? 0)) >>> 0
  }

  return () => {
    seed = (seed * 1_664_525 + 1_013_904_223) >>> 0
    return seed / 4_294_967_296
  }
}

function pickPalette(prompt: string) {
  const normalizedPrompt = prompt.toLowerCase()

  if (normalizedPrompt.includes("red")) {
    return ["#3b0d12", "#8f2230", "#d14a5d", "#f4d6da"]
  }

  if (normalizedPrompt.includes("blue")) {
    return ["#0b1f3a", "#1d4f91", "#6ba3d9", "#d7e8f8"]
  }

  if (normalizedPrompt.includes("green")) {
    return ["#0f2a1d", "#2f6b47", "#7fba93", "#dcefe3"]
  }

  if (normalizedPrompt.includes("white") || normalizedPrompt.includes("cream")) {
    return ["#f7f3eb", "#e8dfcf", "#cfc1a9", "#8c7d66"]
  }

  return ["#111111", "#444444", "#9f9f9f", "#f3f3f3"]
}

function buildFallbackTextureSvg(prompt: string) {
  const palette = pickPalette(prompt)
  const random = createSeededRandom(prompt)
  const stripes = Array.from({ length: 12 }, (_, index) => {
    const y = index * 96
    const opacity = 0.08 + random() * 0.12
    const color = palette[index % palette.length]

    return `<rect x="-120" y="${y}" width="1264" height="42" fill="${color}" opacity="${opacity.toFixed(3)}" transform="rotate(${index % 2 === 0 ? -8 : 8} 512 512)" />`
  }).join("")

  const dots = Array.from({ length: 28 }, () => {
    const cx = Math.round(random() * 1024)
    const cy = Math.round(random() * 1024)
    const radius = 10 + Math.round(random() * 26)
    const color = palette[Math.floor(random() * palette.length)]
    const opacity = 0.05 + random() * 0.12

    return `<circle cx="${cx}" cy="${cy}" r="${radius}" fill="${color}" opacity="${opacity.toFixed(3)}" />`
  }).join("")

  return `
    <svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
      <defs>
        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${palette[0]}"/>
          <stop offset="50%" stop-color="${palette[1]}"/>
          <stop offset="100%" stop-color="${palette[2]}"/>
        </linearGradient>
        <filter id="soften">
          <feGaussianBlur stdDeviation="14"/>
        </filter>
      </defs>
      <rect width="1024" height="1024" fill="url(#bg)"/>
      <rect width="1024" height="1024" fill="${palette[3]}" opacity="0.08"/>
      ${stripes}
      <g filter="url(#soften)">
        ${dots}
      </g>
      <rect x="24" y="24" width="976" height="976" rx="36" ry="36" fill="none" stroke="${palette[3]}" stroke-opacity="0.18" stroke-width="8"/>
    </svg>
  `.trim()
}

function svgToDataUri(svgCode: string) {
  const svgBase64 = Buffer.from(svgCode).toString("base64")
  return `data:image/svg+xml;base64,${svgBase64}`
}

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json()

    if (!prompt) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 })
    }

    // Get API Key from env or database
    let apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      apiKey = (await getSetting("GEMINI_API_KEY")) || ""
    }

    if (!apiKey) {
      const fallbackSvg = buildFallbackTextureSvg(prompt)
      return NextResponse.json({
        image: svgToDataUri(fallbackSvg),
        fallback: true,
        provider: "local-svg",
      })
    }

    const genAI = new GoogleGenerativeAI(apiKey)

    // Attempt 1: Try direct Imagen 3 API (often restricted or beta)
    try {
      const imagenResponse = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instances: [{ prompt: `${prompt}, seamless texture, high quality` }],
            parameters: {
              sampleCount: 1,
              aspectRatio: "1:1",
              outputOptions: { mimeType: "image/png" },
            },
          }),
        }
      )

      if (imagenResponse.ok) {
        const data = await imagenResponse.json()
        const imageBase64 = data.predictions?.[0]?.bytesBase64Encoded
        if (imageBase64) {
          return NextResponse.json({ image: `data:image/png;base64,${imageBase64}` })
        }
      }
    } catch {
      console.log("Imagen API failed, falling back to SVG generation")
    }

    // Attempt 2: Fallback to Gemini 1.5 Pro (High capability) to generate SVG
    // Using the most capable model available for code generation
    // Attempt 2: Fallback to SVG generation using the best available Gemini model
    // We try the requested latest 2.0 experimental models first, then fallback to stable 1.5.
    const modelsToTry = [
      "gemini-2.0-pro-exp",
      "gemini-2.0-flash-exp",
      "gemini-1.5-pro",
      "gemini-1.5-flash",
    ]

    let svgCode = ""
    let generationError = null

    for (const modelName of modelsToTry) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName })

        const svgPrompt = `
          You are an expert SVG texture designer.
          Create a seamless, high-quality SVG pattern based on this description: "${prompt}".
          
          Requirements:
          - Return ONLY the raw SVG code.
          - No markdown formatting (no \`\`\`xml or \`\`\`svg).
          - Use complex patterns, gradients, and filters to make it look realistic if possible.
          - Ensure the SVG has width="1024" height="1024" and viewBox="0 0 1024 1024".
          - Be creative with paths and colors to match the description.
        `

        const result = await model.generateContent(svgPrompt)
        const response = await result.response
        svgCode = response.text()

        // If we got here, it worked
        break
      } catch (error) {
        console.log(`Note: Model ${modelName} not available, trying next one...`)
        generationError = error
        continue
      }
    }

    if (!svgCode) {
      throw generationError || new Error("All models failed to generate SVG")
    }

    // Cleanup: Remove any markdown if present
    svgCode = svgCode.replaceAll("```xml", "").replaceAll("```svg", "").replaceAll("```", "").trim()

    if (!svgCode.startsWith("<svg")) {
      // Basic check, if it failed to give SVG, throw
      throw new Error("Failed to generate SVG")
    }

    return NextResponse.json({ image: svgToDataUri(svgCode), provider: "gemini-svg" })
  } catch (error) {
    console.error("Generate Texture Error:", error)
    try {
      const fallbackSvg = buildFallbackTextureSvg("neutral luxury texture")
      return NextResponse.json({
        image: svgToDataUri(fallbackSvg),
        fallback: true,
        provider: "local-svg",
      })
    } catch {
      return NextResponse.json(
        { error: "Failed to generate texture. Please try again." },
        { status: 500 }
      )
    }
  }
}
