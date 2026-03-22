"use client"

import { ArrowBack as ArrowBackIcon, MailOutline as MailOutlineIcon } from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Link as MuiLink,
  TextField,
  Typography,
} from "@mui/material"
import Link from "next/link"
import { useState } from "react"
import { toast } from "sonner"

import { showAdminErrorToast } from "@/lib/admin-toast"

type ForgotPasswordResponse = {
  message: string
  supportEmail?: string
  resetUrl?: string
}

export default function AdminForgotPasswordPage() {
  const [email, setEmail] = useState("")
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  const [resetUrl, setResetUrl] = useState("")
  const [supportEmail, setSupportEmail] = useState("")

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      })

      const data = (await response.json()) as ForgotPasswordResponse & { error?: string }

      if (!response.ok) {
        throw new Error(data.error || "Failed to start password reset.")
      }

      setSuccessMessage(data.message)
      setResetUrl(data.resetUrl || "")
      setSupportEmail(data.supportEmail || "")
      toast.success("Password reset instructions are ready")
    } catch (error) {
      showAdminErrorToast(error, "Failed to start password reset", {
        context: "Forgot password / request reset",
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card sx={{ maxWidth: 430, width: "100%", mx: "auto", p: { xs: 1, sm: 2 } }}>
      <CardContent sx={{ display: "flex", flexDirection: "column", gap: 2.25 }}>
        <Box sx={{ display: "flex", justifyContent: "center" }}>
          <Box
            component="img"
            src="/logo.jpg"
            alt="Logo"
            sx={{ height: 52, width: "auto", borderRadius: 1.5 }}
          />
        </Box>

        <Box sx={{ textAlign: "center" }}>
          <Typography variant="h5" component="h1" fontWeight={700}>
            Forgot Password
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            Enter your admin email and we&apos;ll help you get back in.
          </Typography>
        </Box>

        {successMessage ? (
          <Alert severity="success">
            <Typography variant="body2">{successMessage}</Typography>
            {supportEmail ? (
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                Need help? Contact{" "}
                <MuiLink href={`mailto:${supportEmail}`} underline="hover">
                  {supportEmail}
                </MuiLink>
                .
              </Typography>
            ) : null}
          </Alert>
        ) : null}

        {resetUrl ? (
          <Alert severity="info">
            <Typography variant="body2" fontWeight={600}>
              Development reset link
            </Typography>
            <Typography variant="body2" sx={{ mt: 0.5, wordBreak: "break-all" }}>
              {resetUrl}
            </Typography>
            <Box sx={{ display: "flex", gap: 1, mt: 1.25, flexWrap: "wrap" }}>
              <Button
                size="small"
                variant="outlined"
                onClick={() => {
                  navigator.clipboard
                    .writeText(resetUrl)
                    .then(() => {
                      toast.success("Reset link copied")
                    })
                    .catch(() => {
                      toast.error("Could not copy reset link")
                    })
                }}
              >
                Copy Link
              </Button>
              <Button size="small" variant="contained" component={Link} href={resetUrl}>
                Open Reset Page
              </Button>
            </Box>
          </Alert>
        ) : null}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ display: "flex", flexDirection: "column", gap: 2 }}
        >
          <TextField
            label="Admin Email"
            type="email"
            autoComplete="email"
            required
            fullWidth
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            disabled={loading}
            startIcon={<MailOutlineIcon />}
          >
            {loading ? "Preparing..." : "Send Reset Help"}
          </Button>

          <Button
            component={Link}
            href="/admin/login"
            color="inherit"
            startIcon={<ArrowBackIcon />}
          >
            Back to Sign In
          </Button>
        </Box>
      </CardContent>
    </Card>
  )
}
