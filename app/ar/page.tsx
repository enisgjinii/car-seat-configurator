"use client"

import { Box, Typography } from "@mui/material"
import dynamic from "next/dynamic"
import { Suspense } from "react"

// Dynamically import AR viewer to prevent SSR issues with @google/model-viewer
const ARPageViewer = dynamic(
  () => import("../../components/ar-page-viewer").then((mod) => ({ default: mod.ARPageViewer })),
  {
    ssr: false,
    loading: () => (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Typography>Loading AR experience...</Typography>
      </Box>
    ),
  }
)

export default function ARPage() {
  return (
    <Suspense
      fallback={
        <Box
          sx={{
            minHeight: "100vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Typography>Loading AR experience...</Typography>
        </Box>
      }
    >
      <ARPageViewer />
    </Suspense>
  )
}
