"use client"

import { Box, Typography } from "@mui/material"

interface PreviewSectionProps {
  seatPreviewImages: string[]
}

export function PreviewSection({ seatPreviewImages }: PreviewSectionProps) {
  // Column Header Style
  const headerStyle = {
    bgcolor: "#e0e0e0",
    color: "black",
    py: 1.5,
    px: 2,
    fontWeight: 700,
    textTransform: "uppercase" as const,
    textAlign: "center" as const,
    borderBottom: "1px solid #ccc",
    fontSize: "0.9rem",
  }

  // Column Content Style
  const columnStyle = {
    bgcolor: "white",
    height: "100%",
    minHeight: "60vh",
    display: "flex",
    flexDirection: "column" as const,
    borderRight: "1px solid #eee",
  }

  return (
    <Box sx={{ ...columnStyle, bgcolor: "white" }}>
      <Box sx={headerStyle}>3D Configuration</Box>
      <Box
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          p: 2,
          bgcolor: "#fff",
        }}
      >
        <Box
          sx={{
            width: "100%",
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            minHeight: 300,
          }}
        >
          {seatPreviewImages && seatPreviewImages.length > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={seatPreviewImages[0]}
              alt="3D Preview"
              style={{
                maxWidth: "100%",
                maxHeight: "100%",
                objectFit: "contain",
                filter: "drop-shadow(0px 10px 20px rgba(0,0,0,0.2))",
              }}
            />
          ) : (
            <Typography color="text.secondary">Preview Loading...</Typography>
          )}
        </Box>

        {/* Thumbnail strip if multiple images */}
        {seatPreviewImages && seatPreviewImages.length > 1 && (
          <Box
            sx={{
              mt: 2,
              display: "flex",
              gap: 1,
              overflowX: "auto",
              maxWidth: "100%",
              pb: 1,
            }}
          >
            {seatPreviewImages.slice(1).map((img, i) => (
              <Box
                key={i}
                sx={{ width: 50, height: 50, border: "1px solid #ddd", cursor: "pointer" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={`thumb-${i}`}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </Box>
            ))}
          </Box>
        )}
      </Box>
    </Box>
  )
}
