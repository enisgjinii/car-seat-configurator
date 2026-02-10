"use client"

import ArrowBackIcon from "@mui/icons-material/ArrowBack"
import { Box, Button } from "@mui/material"
import { useRouter } from "next/navigation"

export function CheckoutHeader() {
  const router = useRouter()

  return (
    <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => router.back()}
        sx={{ color: "white", textTransform: "none" }}
      >
        Back to Edit
      </Button>
    </Box>
  )
}
