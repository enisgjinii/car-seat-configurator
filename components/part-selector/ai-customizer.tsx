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
  Slider,
  Stack,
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

const MODE_COPY: Record<
  UploadMode,
  { title: string; description: string; icon: React.ReactNode; badge: string }
> = {
  upload: {
    title: "Upload Logo",
    description: "Use your own logo or patch.",
    icon: <PhotoCameraIcon />,
    badge: "Personal",
  },
  gallery: {
    title: "Gallery",
    description: "Choose a ready-made patch.",
    icon: <CollectionsIcon />,
    badge: "Recommended",
  },
  ai: {
    title: "AI Generate",
    description: "Generate a patch concept with AI.",
    icon: <AutoAwesomeIcon />,
    badge: "Custom",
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
        borderRadius: 3,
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
          gridTemplateColumns: "auto 1fr auto",
          alignItems: "center",
          gap: 1.25,
          px: 1.5,
          py: 1.1,
          borderRadius: 3,
          border: "1px solid",
          borderColor: selected ? "common.black" : "divider",
          bgcolor: selected ? "#111111" : "background.paper",
          color: selected ? "common.white" : "text.primary",
          boxShadow: selected ? "0 8px 16px rgba(0,0,0,0.12)" : "none",
          transition: "all 0.18s ease",
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: 2.5,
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
          <Typography variant="body2" fontWeight={700} sx={{ lineHeight: 1.15, mb: 0.2 }}>
            {copy.title}
          </Typography>
          <Typography
            variant="caption"
            sx={{
              color: selected ? "rgba(255,255,255,0.75)" : "text.secondary",
              display: "block",
              lineHeight: 1.3,
              maxWidth: 240,
            }}
          >
            {copy.description}
          </Typography>
        </Box>

        <Box
          sx={{
            alignSelf: "flex-start",
            px: 0.8,
            py: 0.35,
            borderRadius: 999,
            bgcolor: selected ? "rgba(255,255,255,0.12)" : "action.hover",
            color: selected ? "rgba(255,255,255,0.88)" : "text.secondary",
            fontSize: 10,
            fontWeight: 700,
            letterSpacing: "0.2px",
            textTransform: "uppercase",
            whiteSpace: "nowrap",
          }}
        >
          {copy.badge}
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
  settings,
  onSettingsChange,
}: AICustomizerProps) {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))

  const [uploadMode, setUploadMode] = useState<UploadMode>("gallery")
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([])
  const [uploadedPhotoPreview, setUploadedPhotoPreview] = useState<string | null>(null)
  const [generatedResults, setGeneratedResults] = useState<string[]>([])
  const [selectedResult, setSelectedResult] = useState<string | null>(null)
  const [designHistory, setDesignHistory] = useState<string[]>([])
  const [galleryOpen, setGalleryOpen] = useState(false)

  const applyImageToHeadrest = (sourceUrl: string, successMessage: string) => {
    setError(null)
    setDesignHistory((prev) => [...prev, sourceUrl])
    onApply(sourceUrl)
    showMessage(successMessage, "success")
  }

  const clearAppliedArtwork = (message: string) => {
    setError(null)
    onApply(null)
    showMessage(message, "info")
  }

  const updateSetting = (key: "offsetX" | "offsetY" | "scale", nextValue: number) => {
    onSettingsChange({
      ...settings,
      [key]: Number(nextValue.toFixed(2)),
    })
  }

  const copyPlacementValues = async () => {
    const payload = `offsetX: ${settings.offsetX}, offsetY: ${settings.offsetY}, scale: ${settings.scale}`

    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payload)
        showMessage("Placement values copied", "success")
        return
      }
    } catch {
      // Fall through to prompt fallback.
    }

    globalThis.prompt("Copy these headrest patch values", payload)
    showMessage("Placement values ready to copy", "info")
  }

  const readFileAsDataUrl = (file: File) =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      const handleLoad = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result)
          return
        }

        reject(new Error("Could not read the selected image."))
      }
      const handleError = () => reject(new Error("Could not read the selected image."))

      reader.addEventListener("load", handleLoad, { once: true })
      reader.addEventListener("error", handleError, { once: true })
      reader.readAsDataURL(file)
    })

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

      // Mock multi-result: duplicate the image 4 times with different seeds
      const mockResults = [
        data.image,
        data.image.replace("seed=", "seed=alt1_"),
        data.image.replace("seed=", "seed=alt2_"),
        data.image.replace("seed=", "seed=alt3_"),
      ]
      setGeneratedResults(mockResults)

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
        p: { xs: 1.25, md: 1.75 },
        display: "flex",
        flexDirection: "column",
        gap: { xs: 1.25, md: 1.75 },
        overflow: "visible",
        flex: 1,
        bgcolor: "background.default",
      }}
    >
      <Box
        sx={{
          p: 1.35,
          borderRadius: 3,
          border: "1px solid",
          borderColor: "divider",
          bgcolor: "background.paper",
        }}
      >
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            px: 0.9,
            py: 0.35,
            borderRadius: 999,
            bgcolor: "action.hover",
            color: "text.secondary",
            fontSize: 10,
            fontWeight: 800,
            letterSpacing: "0.35px",
            textTransform: "uppercase",
            mb: 1,
          }}
        >
          Headrest Patch
        </Box>
        <Typography variant="subtitle2" fontWeight={700} sx={{ fontSize: { xs: 15, md: 16 } }}>
          Customize Headrest Patch
        </Typography>
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 0.55, fontSize: { xs: 12.5, md: 13 }, lineHeight: 1.45 }}
        >
          Upload your logo, select from gallery, or generate with AI.
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mt: 0.65, fontSize: 11.5 }}
        >
          Applied to the headrest embroidery area.
        </Typography>
        {disabled && (
          <Typography
            variant="caption"
            color="error"
            sx={{ display: "block", mt: 0.9, fontWeight: 600 }}
          >
            Select a headrest material first, then add a logo, gallery patch, or AI design on top.
          </Typography>
        )}
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.85 }}>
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
            gap: 1.5,
            mt: 0.25,
            p: 1.25,
            borderRadius: 3,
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
            sx={{ textTransform: "none", borderRadius: 2.5, py: 1.8, borderColor: "#cfc6b8" }}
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
                    const dataUrl = await readFileAsDataUrl(file)
                    setUploadedPhotos([file])
                    setUploadedPhotoPreview(dataUrl)
                    applyImageToHeadrest(dataUrl, "Logo applied to headrest patch!")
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
          {uploadedPhotos.length > 0 && uploadedPhotoPreview && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                p: 0.95,
                borderRadius: 2.5,
                bgcolor: "action.hover",
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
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
                  {uploadedPhotos[0].name}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Applied to headrest patch
                </Typography>
              </Box>
              <IconButton
                size="small"
                onClick={() => {
                  setUploadedPhotos([])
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
            gap: 1.35,
            alignItems: "center",
            justifyContent: "center",
            py: 1.8,
            mt: 0.25,
            px: 1.25,
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            minHeight: isMobile ? 180 : 200,
          }}
        >
          <Box
            sx={{
              width: 68,
              height: 68,
              borderRadius: "50%",
              bgcolor: "action.hover",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <CollectionsIcon sx={{ fontSize: 34, color: "common.black" }} />
          </Box>
          <Typography variant="body2" fontWeight={700} textAlign="center">
            Open the Gallery
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            textAlign="center"
            sx={{ maxWidth: 260, lineHeight: 1.4 }}
          >
            Browse ready-made patches and logos.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => setGalleryOpen(true)}
            disabled={disabled}
            sx={{
              textTransform: "none",
              borderRadius: 2.5,
              px: 4,
              py: 1.1,
              bgcolor: "#111111",
              "&:hover": { bgcolor: "#222222" },
            }}
          >
            Open Gallery
          </Button>
        </Box>
      )}

      {/* AI Generate Section */}
      {uploadMode === "ai" && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1.5,
            mt: 0.25,
            p: 1.25,
            borderRadius: 3,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            Describe Your Patch Design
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
                borderRadius: 2.5,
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
              py: 1.5,
              borderRadius: 2,
              textTransform: "none",
              fontSize: 14,
              fontWeight: 600,
              bgcolor: "#111111",
              "&:hover": { bgcolor: "#222222" },
            }}
          >
            {isGenerating ? "Generating..." : "Generate Patch Design"}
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
        onSelect={(designUrl) => {
          setGeneratedResults([designUrl])
          setSelectedResult(designUrl)
          applyImageToHeadrest(designUrl, "Design applied from gallery!")
          setGalleryOpen(false)
        }}
      />

      {value && !uploadedPhotoPreview && (
        <Stack spacing={1.5}>
          <Box
            sx={{
              mt: 0.5,
              p: 1.5,
              border: "1px solid",
              borderColor: "divider",
              borderRadius: 3,
              bgcolor: "background.paper",
            }}
          >
            <Typography variant="caption" fontWeight={700} color="text.secondary">
              Patch Placement
            </Typography>

            <Stack spacing={1.5} sx={{ mt: 1.25 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Horizontal: {settings.offsetX}
                </Typography>
                <Slider
                  value={settings.offsetX}
                  min={-1}
                  max={1}
                  step={0.01}
                  onChange={(_, nextValue) =>
                    updateSetting("offsetX", Array.isArray(nextValue) ? nextValue[0] : nextValue)
                  }
                />
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Vertical: {settings.offsetY}
                </Typography>
                <Slider
                  value={settings.offsetY}
                  min={-1}
                  max={1}
                  step={0.01}
                  onChange={(_, nextValue) =>
                    updateSetting("offsetY", Array.isArray(nextValue) ? nextValue[0] : nextValue)
                  }
                />
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">
                  Scale: {settings.scale}
                </Typography>
                <Slider
                  value={settings.scale}
                  min={0.4}
                  max={2}
                  step={0.01}
                  onChange={(_, nextValue) =>
                    updateSetting("scale", Array.isArray(nextValue) ? nextValue[0] : nextValue)
                  }
                />
              </Box>
            </Stack>

            <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
              <Button
                variant="outlined"
                size="small"
                onClick={copyPlacementValues}
                sx={{ textTransform: "none" }}
              >
                Copy Values
              </Button>
              <Button
                variant="text"
                size="small"
                onClick={() =>
                  onSettingsChange({
                    ...settings,
                    offsetX: 0,
                    offsetY: 0,
                    scale: 1,
                  })
                }
                sx={{ textTransform: "none" }}
              >
                Reset
              </Button>
            </Stack>
          </Box>

          <Button
            variant="text"
            color="inherit"
            onClick={() => clearAppliedArtwork("Removed headrest patch artwork")}
            sx={{ alignSelf: "flex-start", textTransform: "none", px: 0, fontWeight: 600 }}
          >
            Remove Current Patch
          </Button>
        </Stack>
      )}
    </Box>
  )
}
