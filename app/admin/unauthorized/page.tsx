"use client"

import { Box, Button, Stack, Typography } from "@mui/material"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

import { showAdminErrorToast } from "@/lib/admin-toast"

export default function AdminUnauthorizedPage() {
  const router = useRouter()

  useEffect(() => {
    showAdminErrorToast(
      "You do not have access to this admin section.",
      "You do not have access to this admin section.",
      {
        context: "Admin access / unauthorized page",
        description: "Copy the details or email them if this account should have access.",
      }
    )
  }, [])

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
          <Button variant="contained" onClick={() => router.push("/admin/dashboard")}>
            Back to Dashboard
          </Button>
          <Button variant="outlined" color="inherit" onClick={() => router.push("/admin/login")}>
            Switch Account
          </Button>
        </Box>
      </Stack>
    </Box>
  )
}
