import { GoogleGenerativeAI } from "@google/generative-ai"
import { NextResponse } from "next/server"

import { getSetting } from "@/lib/db"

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
      return NextResponse.json({ error: "Gemini API key is not configured" }, { status: 500 })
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

    // Convert to Base64 for data URI
    const svgBase64 = Buffer.from(svgCode).toString("base64")
    const dataUri = `data:image/svg+xml;base64,${svgBase64}`

    return NextResponse.json({ image: dataUri })
  } catch (error) {
    console.error("Generate Texture Error:", error)
    return NextResponse.json(
      { error: "Failed to generate texture. Please try again." },
      { status: 500 }
    )
  }
}
