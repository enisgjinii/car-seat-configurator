"use client"

import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome"
import CheckIcon from "@mui/icons-material/Check"
import CollectionsIcon from "@mui/icons-material/Collections"
import DeleteIcon from "@mui/icons-material/Delete"
import PhotoCameraIcon from "@mui/icons-material/PhotoCamera"
import UndoIcon from "@mui/icons-material/Undo"
import {
  Box,
  Button,
  Card,
  CircularProgress,
  IconButton,
  Skeleton,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { useState } from "react"

import type { HeadrestDecalSettings } from "@/hooks/use-seat-configurator"

import { GalleryModal } from "../gallery-modal"

interface AICustomizerProps {
  onApply: (imageUrl: string | null) => void
  onPriceUpdate?: (price: number) => void
  hasGenerated: boolean
  setHasGenerated: (val: boolean) => void
  showMessage: (msg: string, severity: "success" | "info" | "warning") => void
  value?: string | null
  disabled?: boolean
  settings: HeadrestDecalSettings
  onSettingsChange: (settings: HeadrestDecalSettings) => void
}

type UploadMode = "upload" | "gallery" | "ai"

const HEADREST_ARTWORK_MAX_DIMENSION = 1600
const DESIGN_HISTORY_LIMIT = 5

function loadImage(source: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.crossOrigin = "anonymous"
    image.decoding = "async"
    image.addEventListener("load", () => resolve(image), { once: true })
    image.addEventListener("error", () => reject(new Error("Could not read the selected image.")), {
      once: true,
    })
    image.src = source
  })
}

async function optimizeImageSource(source: string) {
  const image = await loadImage(source)
  const largestSide = Math.max(
    image.naturalWidth || image.width,
    image.naturalHeight || image.height
  )
  const scale = Math.min(1, HEADREST_ARTWORK_MAX_DIMENSION / Math.max(largestSide, 1))
  const width = Math.max(1, Math.round((image.naturalWidth || image.width) * scale))
  const height = Math.max(1, Math.round((image.naturalHeight || image.height) * scale))

  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height

  const ctx = canvas.getContext("2d")
  if (!ctx) {
    throw new Error("Could not optimize the selected image.")
  }

  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = "high"
  ctx.drawImage(image, 0, 0, width, height)

  const webpDataUrl = canvas.toDataURL("image/webp", 0.92)
  return webpDataUrl.startsWith("data:image/webp") ? webpDataUrl : canvas.toDataURL("image/png")
}

async function readFileAsOptimizedDataUrl(file: File) {
  const objectUrl = URL.createObjectURL(file)

  try {
    return await optimizeImageSource(objectUrl)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

const MODE_COPY: Record<UploadMode, { title: string; description: string; icon: React.ReactNode }> =
  {
    upload: {
      title: "Upload Logo",
      description: "Use your logo.",
      icon: <PhotoCameraIcon />,
    },
    gallery: {
      title: "Gallery",
      description: "Ready-made patch.",
      icon: <CollectionsIcon />,
    },
    ai: {
      title: "AI Generate",
      description: "Create with AI.",
      icon: <AutoAwesomeIcon />,
    },
  }

function UploadModeCard({
  mode,
  selected,
  disabled,
  onSelect,
}: {
  mode: UploadMode
  selected: boolean
  disabled: boolean
  onSelect: (mode: UploadMode) => void
}) {
  const copy = MODE_COPY[mode]

  return (
    <Button
      variant="text"
      onClick={() => onSelect(mode)}
      disabled={disabled}
      sx={{
        p: 0,
        borderRadius: 2.5,
        textTransform: "none",
        justifyContent: "stretch",
        minHeight: 0,
        width: "100%",
      }}
    >
      <Box
        sx={{
          width: "100%",
          display: "grid",
          gridTemplateColumns: "auto 1fr",
          alignItems: "center",
          gap: 0.9,
          px: 1,
          py: 0.75,
          borderRadius: 2,
          border: "1px solid",
          borderColor: selected ? "common.black" : "divider",
          bgcolor: selected ? "#111111" : "background.paper",
          color: selected ? "common.white" : "text.primary",
          boxShadow: "none",
          transition: "all 0.18s ease",
        }}
      >
        <Box
          sx={{
            width: 34,
            height: 34,
            borderRadius: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: selected ? "rgba(255,255,255,0.14)" : "action.hover",
            color: selected ? "common.white" : "common.black",
            flexShrink: 0,
          }}
        >
          {copy.icon}
        </Box>

        <Box sx={{ textAlign: "left", minWidth: 0 }}>
          <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.05, mb: 0.05 }}>
            {copy.title}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: selected ? "rgba(255,255,255,0.75)" : "text.secondary",
              display: "block",
              lineHeight: 1.15,
            }}
          >
            {copy.description}
          </Typography>
        </Box>
      </Box>
    </Button>
  )
}

export function AICustomizer({
  onApply,
  onPriceUpdate,
  hasGenerated,
  setHasGenerated,
  showMessage,
  value = null,
  disabled = false,
}: AICustomizerProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))

  const [uploadMode, setUploadMode] = useState<UploadMode>("gallery")
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [isApplyingGallery, setIsApplyingGallery] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [uploadedPhotoName, setUploadedPhotoName] = useState<string | null>(null)
  const [uploadedPhotoPreview, setUploadedPhotoPreview] = useState<string | null>(null)
  const [generatedResults, setGeneratedResults] = useState<string[]>([])
  const [selectedResult, setSelectedResult] = useState<string | null>(null)
  const [designHistory, setDesignHistory] = useState<string[]>([])
  const [galleryOpen, setGalleryOpen] = useState(false)

  const applyImageToHeadrest = (
    sourceUrl: string,
    successMessage: string,
    options?: { trackHistory?: boolean }
  ) => {
    setError(null)
    if (options?.trackHistory !== false) {
      setDesignHistory((previous) => {
        const next = previous.at(-1) === sourceUrl ? previous : [...previous, sourceUrl]
        return next.slice(-DESIGN_HISTORY_LIMIT)
      })
    }
    onApply(sourceUrl)
    showMessage(successMessage, "success")
  }

  const clearAppliedArtwork = (message: string) => {
    setError(null)
    onApply(null)
    showMessage(message, "info")
  }

  const handleGenerate = async () => {
    if (!prompt) return
    setIsGenerating(true)
    setError(null)
    try {
      const res = await fetch("/api/generate-texture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Failed to generate image")
      }

      const optimizedResult = await optimizeImageSource(data.image)
      setGeneratedResults([optimizedResult])
      setSelectedResult(optimizedResult)

      // Apply fixed pricing on FIRST generation only
      if (!hasGenerated && onPriceUpdate) {
        onPriceUpdate(50) // Fixed 0 increase
        setHasGenerated(true)
        showMessage("AI Design fee (0) added to your total", "info")
      }
    } catch (error_: unknown) {
      setError(error_ instanceof Error ? error_.message : "An unknown error occurred")
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <Box
      sx={{
        p: { xs: 1, md: 1.75 },
        display: "flex",
        flexDirection: "column",
        gap: { xs: 1, md: 1.75 },
        overflow: "visible",
        flex: 1,
      }}
    >
      <Box
        sx={{
          p: { xs: 0.95, md: 1.1 },
          borderRadius: 2,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Typography variant="subtitle2" fontWeight={700} sx={{ fontSize: { xs: 14, md: 15 } }}>
          Customize Headrest Patch
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.2, fontSize: { xs: 12, md: 12.5 }, lineHeight: 1.3 }}
        >
          Upload, choose from the gallery, or generate with AI.
        </Typography>
        {disabled && (
          <Typography
            variant="caption"
            color="error"
            sx={{ display: "block", mt: 0.75, fontWeight: 600, lineHeight: 1.3 }}
          >
            Select a headrest material first.
          </Typography>
        )}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.65 }}>
        {(["upload", "gallery", "ai"] as UploadMode[]).map((mode) => (
          <UploadModeCard
            key={mode}
            mode={mode}
            selected={uploadMode === mode}
            disabled={disabled}
            onSelect={setUploadMode}
          />
        ))}
      </Box>

      {uploadMode === "upload" && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            mt: 0.25,
            p: 0.9,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            Upload Your Logo
          </Typography>
          <Button
            variant="outlined"
            component="label"
            size="large"
            disabled={disabled}
            startIcon={<PhotoCameraIcon />}
            sx={{ textTransform: "none", borderRadius: 2, py: 1, borderColor: "#cfc6b8" }}
          >
            Choose Image File
            <input
              type="file"
              hidden
              accept="image/*"
              onChange={async (e) => {
                if (e.target.files && e.target.files[0]) {
                  const file = e.target.files[0]
                  try {
                    const dataUrl = await readFileAsOptimizedDataUrl(file)
                    setUploadedPhotoName(file.name)
                    setUploadedPhotoPreview(dataUrl)
                    applyImageToHeadrest(dataUrl, "Logo applied to headrest patch!", {
                      trackHistory: false,
                    })
                  } catch (error_: unknown) {
                    setError(
                      error_ instanceof Error
                        ? error_.message
                        : "Could not read the selected image."
                    )
                  }
                }
              }}
            />
          </Button>
          {uploadedPhotoName && uploadedPhotoPreview && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                p: 0.8,
                borderRadius: 2,
                bgcolor: "action.hover",
              }}
            >
              <Box
                sx={{
                  width: 60,
                  height: 60,
                  borderRadius: 2,
                  overflow: "hidden",
                  border: 2,
                  borderColor: "primary.main",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={uploadedPhotoPreview}
                  alt="Uploaded logo"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Box>
              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" fontWeight={500}>
                  {uploadedPhotoName}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Applied to headrest patch
                </Typography>
              </Box>
              <IconButton
                size="small"
                onClick={() => {
                  setUploadedPhotoName(null)
                  setUploadedPhotoPreview(null)
                  clearAppliedArtwork("Removed headrest patch artwork")
                }}
                color="error"
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
            </Box>
          )}
        </Box>
      )}

      {/* Gallery Section */}
      {uploadMode === "gallery" && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0.75,
            alignItems: "center",
            justifyContent: "center",
            py: 1,
            mt: 0.25,
            px: 0.9,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              bgcolor: "action.hover",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CollectionsIcon sx={{ fontSize: 22, color: "common.black" }} />
          </Box>
          <Typography variant="body2" fontWeight={700} textAlign="center">
            Ready-Made Gallery
          </Typography>
          <Button
            variant="contained"
            size="medium"
            onClick={() => setGalleryOpen(true)}
            disabled={disabled || isApplyingGallery}
            sx={{
              textTransform: "none",
              borderRadius: 2,
              px: 2.25,
              py: 0.75,
              bgcolor: "#111111",
              "&:hover": { bgcolor: "#222222" },
            }}
          >
            {isApplyingGallery ? "Applying..." : "Open Gallery"}
          </Button>
        </Box>
      )}

      {/* AI Generate Section */}
      {uploadMode === "ai" && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            mt: 0.25,
            p: 0.9,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            Describe Your Patch
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={isMobile ? 2 : 3}
            placeholder="Example: Minimal lion logo, silver thread, black outline"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={disabled || isGenerating}
            sx={{
              "& .MuiOutlinedInput-root": {
                fontSize: { xs: 12.5, md: 13.5 },
                borderRadius: 2,
                bgcolor: "background.default",
              },
            }}
          />

          <Button
            variant="contained"
            fullWidth
            onClick={handleGenerate}
            disabled={disabled || !prompt || isGenerating}
            startIcon={
              isGenerating ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon />
            }
            sx={{
              py: 1.15,
              borderRadius: 2,
              textTransform: "none",
              fontSize: 13.5,
              fontWeight: 600,
              bgcolor: "#111111",
              "&:hover": { bgcolor: "#222222" },
            }}
          >
            {isGenerating ? "Generating..." : "Generate Design"}
          </Button>

          {/* Loading Skeleton */}
          {isGenerating && (
            <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} variant="rectangular" height={80} sx={{ borderRadius: 2 }} />
              ))}
            </Box>
          )}

          {/* Error Display */}
          {error && (
            <Typography variant="caption" color="error" sx={{ textAlign: "center" }}>
              {error}
            </Typography>
          )}

          {/* Generated Results Grid */}
          {generatedResults.length > 0 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
              <Typography variant="caption" fontWeight={600} color="text.secondary">
                Select A Design
              </Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}>
                {generatedResults.map((result, i) => (
                  <Card
                    key={i}
                    variant="outlined"
                    onClick={() => setSelectedResult(result)}
                    sx={{
                      cursor: "pointer",
                      border: selectedResult === result ? 2 : 1,
                      borderColor: selectedResult === result ? "primary.main" : "divider",
                      borderRadius: 2,
                      overflow: "hidden",
                      position: "relative",
                      aspectRatio: "1/1",
                      transition: "all 0.2s",
                      "&:hover": { borderColor: "primary.light", transform: "translateY(-1px)" },
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={result}
                      alt={`Option ${i + 1}`}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    {selectedResult === result && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          bgcolor: "primary.main",
                          borderRadius: "50%",
                          width: 24,
                          height: 24,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <CheckIcon sx={{ fontSize: 16, color: "white" }} />
                      </Box>
                    )}
                  </Card>
                ))}
              </Box>

              {/* Apply & Undo Buttons */}
              <Box sx={{ display: "flex", gap: 1 }}>
                <Button
                  variant="contained"
                  fullWidth
                  onClick={() => {
                    if (selectedResult) {
                      applyImageToHeadrest(selectedResult, "Design applied to headrest!")
                    }
                  }}
                  disabled={!selectedResult}
                  startIcon={<CheckIcon />}
                  sx={{ textTransform: "none", borderRadius: 2 }}
                >
                  Apply Design
                </Button>
                {designHistory.length > 0 && (
                  <Button
                    variant="outlined"
                    onClick={() => {
                      const prev = designHistory.at(-2)
                      if (prev) {
                        onApply(prev)
                        setDesignHistory((h) => h.slice(0, -1))
                        showMessage("Reverted to previous design", "info")
                      }
                    }}
                    startIcon={<UndoIcon />}
                    sx={{ textTransform: "none", borderRadius: 2, minWidth: "auto", px: 2 }}
                  >
                    Undo
                  </Button>
                )}
              </Box>
            </Box>
          )}
        </Box>
      )}

      {/* Gallery Modal */}
      <GalleryModal
        open={galleryOpen}
        onClose={() => setGalleryOpen(false)}
        onSelect={async (designUrl) => {
          setIsApplyingGallery(true)
          setError(null)

          try {
            const optimizedDesign = await optimizeImageSource(designUrl)
            setGeneratedResults([optimizedDesign])
            setSelectedResult(optimizedDesign)
            applyImageToHeadrest(optimizedDesign, "Design applied from gallery!")
            setGalleryOpen(false)
          } catch (error_: unknown) {
            setError(
              error_ instanceof Error
                ? error_.message
                : "Could not prepare the selected gallery design."
            )
          } finally {
            setIsApplyingGallery(false)
          }
        }}
      />

      {value && !uploadedPhotoPreview && (
        <Box sx={{ mt: 0.5 }}>
          <IconButton
            size="small"
            onClick={() => clearAppliedArtwork("Removed headrest patch artwork")}
            sx={{
              color: "text.secondary",
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 1.5,
            }}
            aria-label="Remove current patch"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      )}
    </Box>
  )
}
