"use client"

import { Box, Button, Typography } from "@mui/material"

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <Box
      sx={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2.5,
        px: 3,
      }}
    >
      <Typography
        variant="h5"
        fontWeight={700}
        sx={{ fontSize: { xs: "1.15rem", sm: "1.5rem" }, textAlign: "center" }}
      >
        Something went wrong
      </Typography>
      <Typography
        color="text.secondary"
        sx={{ textAlign: "center", maxWidth: 400, fontSize: { xs: "0.85rem", sm: "0.95rem" } }}
      >
        An error occurred while loading this page. Please try again or go back to the dashboard.
      </Typography>
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", justifyContent: "center" }}>
        <Button
          variant="contained"
          onClick={reset}
          sx={{ px: 3, py: 1, bgcolor: "grey.900", "&:hover": { bgcolor: "grey.800" } }}
        >
          Try again
        </Button>
        <Button variant="outlined" href="/admin/dashboard" sx={{ px: 3, py: 1 }}>
          Dashboard
        </Button>
      </Box>
    </Box>
  )
}
