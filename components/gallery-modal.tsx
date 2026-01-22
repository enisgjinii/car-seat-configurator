"use client"

import CloseIcon from "@mui/icons-material/Close"
import {
  Box,
  Card,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material"

interface GalleryModalProps {
  open: boolean
  onClose: () => void
  onSelect: (designUrl: string) => void
}

// Mock gallery data - popular designs from MySeat
const mockGalleryDesigns = [
  { id: "1", name: "Dragon Scales", url: "https://picsum.photos/seed/dragon/200" },
  { id: "2", name: "Hexagon Pattern", url: "https://picsum.photos/seed/hexagon/200" },
  { id: "3", name: "Carbon Fiber", url: "https://picsum.photos/seed/carbon/200" },
  { id: "4", name: "Diamond Quilted", url: "https://picsum.photos/seed/diamond/200" },
  { id: "5", name: "Wave Pattern", url: "https://picsum.photos/seed/wave/200" },
  { id: "6", name: "Classic Lines", url: "https://picsum.photos/seed/lines/200" },
  { id: "7", name: "Galaxy Swirl", url: "https://picsum.photos/seed/galaxy/200" },
  { id: "8", name: "Geometric Art", url: "https://picsum.photos/seed/geo/200" },
]

export function GalleryModal({ open, onClose, onSelect }: GalleryModalProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.jpg"
            alt="MySeat Logo"
            style={{
              height: 30,
              width: "auto",
              objectFit: "contain",
            }}
          />
          Gallery
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Select a popular design to use as your starting point
        </Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
            gap: 1.5,
          }}
        >
          {mockGalleryDesigns.map((design) => (
            <Card
              key={design.id}
              variant="outlined"
              onClick={() => {
                onSelect(design.url)
                onClose()
              }}
              sx={{
                cursor: "pointer",
                borderRadius: 2,
                overflow: "hidden",
                position: "relative",
                aspectRatio: "1/1",
                transition: "all 0.2s",
                "&:hover": {
                  borderColor: "primary.main",
                  transform: "scale(1.02)",
                },
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={design.url}
                alt={design.name}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <Box
                sx={{
                  position: "absolute",
                  bottom: 0,
                  left: 0,
                  right: 0,
                  p: 0.5,
                  background: "linear-gradient(to top, rgba(0,0,0,0.7), transparent)",
                }}
              >
                <Typography variant="caption" color="white" fontWeight={500}>
                  {design.name}
                </Typography>
              </Box>
            </Card>
          ))}
        </Box>
      </DialogContent>
    </Dialog>
  )
}
