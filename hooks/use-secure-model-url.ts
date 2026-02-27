"use client"

import { useEffect, useState } from "react"

interface SecureModelUrlResponse {
  url?: string
}

export function useSecureModelUrl(model: "chair" = "chair") {
  const [modelUrl, setModelUrl] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    const loadModelUrl = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch(`/api/secure-model/url?model=${model}`, {
          method: "GET",
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error(`Failed to request secure model URL (${response.status})`)
        }

        const data = (await response.json()) as SecureModelUrlResponse
        if (!data.url) {
          throw new Error("Secure model URL is missing in response")
        }

        if (active) {
          setModelUrl(data.url)
        }
      } catch (error_) {
        if (controller.signal.aborted) return
        if (active) {
          setError(error_ instanceof Error ? error_.message : "Failed to load secure model URL")
          setModelUrl(null)
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    void loadModelUrl()

    return () => {
      active = false
      controller.abort()
    }
  }, [model])

  return { modelUrl, loading, error }
}
