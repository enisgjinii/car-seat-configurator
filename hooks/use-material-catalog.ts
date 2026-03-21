"use client"

import { useEffect, useState } from "react"

import {
  defaultMaterialCatalogItems,
  type MaterialCatalogItem,
  normalizeMaterialCatalogItems,
} from "@/lib/material-catalog"

export function useMaterialCatalog() {
  const [items, setItems] = useState<MaterialCatalogItem[]>(defaultMaterialCatalogItems)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let ignore = false

    const fetchCatalog = async () => {
      setLoading(true)
      setError(null)

      try {
        const response = await fetch("/api/materials", { cache: "no-store" })
        const payload = await response.json()

        if (!response.ok) {
          throw new Error(payload.error || "Failed to load materials")
        }

        const nextItems = normalizeMaterialCatalogItems(payload.items)
        if (!ignore && nextItems.length > 0) {
          setItems(nextItems)
        }
      } catch (error_) {
        if (!ignore) {
          setError((error_ as Error).message)
          setItems(defaultMaterialCatalogItems)
        }
      } finally {
        if (!ignore) {
          setLoading(false)
        }
      }
    }

    fetchCatalog()

    return () => {
      ignore = true
    }
  }, [])

  return { items, loading, error }
}
