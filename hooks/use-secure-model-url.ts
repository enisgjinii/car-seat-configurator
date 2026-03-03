"use client"

import { useEffect, useState } from "react"

interface SecureModelUrlResponse {
  url?: string
  expiresInSeconds?: number
}

type SupportedSecureModel = "chair"

interface CachedUrlEntry {
  url: string
  expiresAt: number
}

const URL_REFRESH_SKEW_MS = 15_000
const FALLBACK_TTL_MS = 90_000
const secureModelUrlCache = new Map<SupportedSecureModel, CachedUrlEntry>()
const secureModelInFlight = new Map<SupportedSecureModel, Promise<CachedUrlEntry>>()

function getValidCachedEntry(model: SupportedSecureModel): CachedUrlEntry | null {
  const cached = secureModelUrlCache.get(model)
  if (!cached) return null
  if (Date.now() >= cached.expiresAt - URL_REFRESH_SKEW_MS) return null
  return cached
}

async function fetchAndCacheModelUrl(model: SupportedSecureModel): Promise<CachedUrlEntry> {
  const cached = getValidCachedEntry(model)
  if (cached) return cached

  const inFlight = secureModelInFlight.get(model)
  if (inFlight) return inFlight

  const requestPromise = (async () => {
    const response = await fetch(`/api/secure-model/url?model=${model}`, {
      method: "GET",
      cache: "no-store",
      credentials: "same-origin",
    })

    if (!response.ok) {
      throw new Error(`Failed to request secure model URL (${response.status})`)
    }

    const data = (await response.json()) as SecureModelUrlResponse
    if (!data.url) {
      throw new Error("Secure model URL is missing in response")
    }

    const ttlMs =
      typeof data.expiresInSeconds === "number" && data.expiresInSeconds > 0
        ? data.expiresInSeconds * 1000
        : FALLBACK_TTL_MS

    const entry: CachedUrlEntry = {
      url: data.url,
      expiresAt: Date.now() + ttlMs,
    }

    secureModelUrlCache.set(model, entry)
    return entry
  })()

  secureModelInFlight.set(model, requestPromise)

  try {
    return await requestPromise
  } finally {
    secureModelInFlight.delete(model)
  }
}

export function useSecureModelUrl(model: SupportedSecureModel | null = "chair") {
  const initialUrl = model ? (getValidCachedEntry(model)?.url ?? null) : null
  const [modelUrl, setModelUrl] = useState<string | null>(initialUrl)
  const [loading, setLoading] = useState(model !== null && !initialUrl)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!model) {
      setModelUrl(null)
      setLoading(false)
      setError(null)
      return
    }

    const cached = getValidCachedEntry(model)
    if (cached) {
      setModelUrl(cached.url)
      setLoading(false)
      setError(null)
      return
    }

    let active = true
    setLoading(true)
    setError(null)

    const loadModelUrl = async () => {
      try {
        const entry = await fetchAndCacheModelUrl(model)
        if (!active) return
        setModelUrl(entry.url)
      } catch (error_) {
        if (!active) return
        setError(error_ instanceof Error ? error_.message : "Failed to load secure model URL")
        setModelUrl(null)
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    void loadModelUrl()

    return () => {
      active = false
    }
  }, [model])

  return { modelUrl, loading, error }
}
