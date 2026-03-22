"use client"

import { LockReset as LockResetIcon } from "@mui/icons-material"
import { Alert, Box, Button, Card, CardContent, TextField, Typography } from "@mui/material"
import Link from "next/link"
import { useRouter, useSearchParams } from "next/navigation"
import { Suspense, useMemo, useState } from "react"
import { toast } from "sonner"

import { showAdminErrorToast } from "@/lib/admin-toast"

function AdminResetPasswordPageContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const token = useMemo(() => searchParams.get("token")?.trim() || "", [searchParams])

  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()

    if (!token) {
      showAdminErrorToast("This reset link is missing its token.", "Invalid reset link", {
        context: "Reset password / missing token",
      })
      return
    }

    if (password.length < 8) {
      showAdminErrorToast(
        "Use at least 8 characters for the new password.",
        "Password is too short",
        {
          context: "Reset password / validation",
        }
      )
      return
    }

    if (password.localeCompare(confirmPassword) !== 0) {
      showAdminErrorToast("The confirmation password does not match.", "Passwords do not match", {
        context: "Reset password / validation",
      })
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ token, password }),
      })

      const data = (await response.json()) as { error?: string; message?: string }

      if (!response.ok) {
        throw new Error(data.error || "Failed to reset password.")
      }

      toast.success(data.message || "Password updated successfully")
      router.replace("/admin/login")
    } catch (error) {
      showAdminErrorToast(error, "Failed to reset password", {
        context: "Reset password / submit",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card sx={{ maxWidth: 430, width: "100%", mx: "auto", p: { xs: 1, sm: 2 } }}>
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}>
        <Box sx={{ textAlign: "center" }}>
          <Typography variant="h5" component="h1" fontWeight={700}>
            Set a New Password
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            Choose a new password for your admin account.
          </Typography>
        </Box>

        {token ? null : (
          <Alert severity="error">
            This reset link is incomplete. Request a new one from the forgot password page.
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <TextField
            label="New Password"
            type="password"
            autoComplete="new-password"
            fullWidth
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          <TextField
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            fullWidth
            required
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading || !token}
            startIcon={<LockResetIcon />}
          >
            {loading ? "Saving..." : "Reset Password"}
          </Button>

          <Button component={Link} href="/admin/forgot-password" color="inherit">
            Need a new reset link?
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}

export default function AdminResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <AdminResetPasswordPageContent />
    </Suspense>
  )
}
