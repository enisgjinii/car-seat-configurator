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

import { GalleryModal } from "../gallery-modal"

interface AICustomizerProps {
  onApply: (imageUrl: string) => void
  onPriceUpdate?: (price: number) => void
  hasGenerated: boolean
  setHasGenerated: (val: boolean) => void
  showMessage: (msg: string, severity: "success" | "info" | "warning") => void
}

type UploadMode = "upload" | "gallery" | "ai"

export function AICustomizer({
  onApply,
  onPriceUpdate,
  hasGenerated,
  setHasGenerated,
  showMessage,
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
        p: { xs: 1.5, md: 2 },
        display: "flex",
        flexDirection: "column",
        gap: { xs: 1.5, md: 2 },
        overflow: "auto",
        flex: 1,
      }}
    >
      {/* Header with explanation */}
      <Box sx={{ mb: 1 }}>
        <Typography variant="subtitle2" fontWeight={600} sx={{ fontSize: { xs: 13, md: 14 } }}>
          Headrest Patch Customization
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Customize the embroidered patch area on your headrest
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.25 }}>
          Applied using UV mapping on the headrest mesh
        </Typography>
      </Box>

      {/* Three distinct options as buttons */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
        <Button
          variant={uploadMode === "upload" ? "contained" : "outlined"}
          onClick={() => setUploadMode("upload")}
          startIcon={<PhotoCameraIcon />}
          sx={{
            py: 1.5,
            justifyContent: "flex-start",
            textTransform: "none",
            borderRadius: 2,
          }}
        >
          <Box sx={{ textAlign: "left" }}>
            <Typography variant="body2" fontWeight={600}>
              Upload Logo
            </Typography>
            <Typography
              variant="caption"
              color={uploadMode === "upload" ? "inherit" : "text.secondary"}
            >
              Upload your own image or logo
            </Typography>
          </Box>
        </Button>

        <Button
          variant={uploadMode === "gallery" ? "contained" : "outlined"}
          onClick={() => setUploadMode("gallery")}
          startIcon={<CollectionsIcon />}
          sx={{
            py: 1.5,
            justifyContent: "flex-start",
            textTransform: "none",
            borderRadius: 2,
          }}
        >
          <Box sx={{ textAlign: "left" }}>
            <Typography variant="body2" fontWeight={600}>
              Gallery
            </Typography>
            <Typography
              variant="caption"
              color={uploadMode === "gallery" ? "inherit" : "text.secondary"}
            >
              Choose from pre-set patches & logos
            </Typography>
          </Box>
        </Button>

        <Button
          variant={uploadMode === "ai" ? "contained" : "outlined"}
          onClick={() => setUploadMode("ai")}
          startIcon={<AutoAwesomeIcon />}
          sx={{
            py: 1.5,
            justifyContent: "flex-start",
            textTransform: "none",
            borderRadius: 2,
          }}
        >
          <Box sx={{ textAlign: "left" }}>
            <Typography variant="body2" fontWeight={600}>
              AI Generate
            </Typography>
            <Typography
              variant="caption"
              color={uploadMode === "ai" ? "inherit" : "text.secondary"}
            >
              Create a custom patch with AI (+0)
            </Typography>
          </Box>
        </Button>
      </Box>

      {/* Upload Logo Section */}
      {uploadMode === "upload" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            UPLOAD YOUR LOGO OR IMAGE
          </Typography>
          <Button
            variant="outlined"
            component="label"
            size="large"
            startIcon={<PhotoCameraIcon />}
            sx={{ textTransform: "none", borderRadius: 2, py: 2 }}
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
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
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
            gap: 1.5,
            alignItems: "center",
            py: 2,
            mt: 1,
          }}
        >
          <CollectionsIcon sx={{ fontSize: 48, color: "primary.main" }} />
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Browse the MySeat Gallery for pre-designed patches and logos
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => setGalleryOpen(true)}
            sx={{ textTransform: "none", borderRadius: 2, px: 4 }}
          >
            Open Gallery
          </Button>
        </Box>
      )}

      {/* AI Generate Section */}
      {uploadMode === "ai" && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 1 }}>
          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            DESCRIBE YOUR PATCH DESIGN
          </Typography>
          <TextField
            fullWidth
            multiline
            rows={isMobile ? 2 : 3}
            placeholder="E.g., A minimalist lion head logo, metallic silver with black outline..."
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            disabled={isGenerating}
            sx={{
              "& .MuiOutlinedInput-root": { fontSize: { xs: 12, md: 13 } },
              bgcolor: "background.default",
            }}
          />

          <Button
            variant="contained"
            fullWidth
            onClick={handleGenerate}
            disabled={!prompt || isGenerating}
            startIcon={
              isGenerating ? <CircularProgress size={16} color="inherit" /> : <AutoAwesomeIcon />
            }
            sx={{
              py: 1.5,
              borderRadius: 2,
              textTransform: "none",
              fontSize: 14,
              fontWeight: 600,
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
                SELECT A DESIGN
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
                      "&:hover": { borderColor: "primary.light" },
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
    </Box>
  )
}
