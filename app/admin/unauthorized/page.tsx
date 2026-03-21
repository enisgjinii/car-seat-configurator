"use client"

import { Box, Button, Stack, Typography } from "@mui/material"
import Link from "next/link"

export default function AdminUnauthorizedPage() {
  return (
    <Box
      sx={{
        minHeight: "60vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Stack spacing={2} sx={{ maxWidth: 520, textAlign: "center" }}>
        <Typography variant="h4" fontWeight={800}>
          Access Restricted
        </Typography>
        <Typography color="text.secondary">
          Your account is signed in, but your current role does not allow access to this admin
          section.
        </Typography>
        <Box sx={{ display: "flex", justifyContent: "center", gap: 1.5 }}>
          <Button component={Link} href="/admin/dashboard" variant="contained">
            Back to Dashboard
          </Button>
          <Button component={Link} href="/admin/login" variant="outlined" color="inherit">
            Switch Account
          </Button>
        </Box>
      </Stack>
    </Box>
  )
}
