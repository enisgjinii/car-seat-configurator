"use client"

import { Box, Button, Typography } from "@mui/material"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 3,
        px: 3,
        bgcolor: "background.default",
      }}
    >
      <Typography
        variant="h4"
        fontWeight={800}
        sx={{ fontSize: { xs: "1.5rem", sm: "2rem" }, textAlign: "center" }}
      >
        Something went wrong
      </Typography>
      <Typography
        color="text.secondary"
        sx={{ textAlign: "center", maxWidth: 420, fontSize: { xs: "0.875rem", sm: "1rem" } }}
      >
        An unexpected error occurred. Please try again.
      </Typography>
      <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap", justifyContent: "center" }}>
        <Button
          variant="contained"
          onClick={reset}
          sx={{ px: 3, py: 1, bgcolor: "grey.900", "&:hover": { bgcolor: "grey.800" } }}
        >
          Try again
        </Button>
        <Button variant="outlined" href="/" sx={{ px: 3, py: 1 }}>
          Go home
        </Button>
      </Box>
    </Box>
  )
}
