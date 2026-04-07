"use client"

import { Login as LoginIcon } from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Link as MuiLink,
  TextField,
  Typography,
} from "@mui/material"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { signIn, useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import { showAdminErrorToast } from "@/lib/admin-toast"

export default function AdminLogin() {
  const router = useRouter()
  const { status } = useSession()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    if (status === "authenticated") {
      router.replace("/admin/dashboard")
    }
  }, [router, status])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const result = await signIn("credentials", {
        redirect: false,
        email,
        password,
        callbackUrl: "/admin/dashboard",
      })

      if (result?.error) {
        setError("Invalid credentials")
        showAdminErrorToast("Invalid credentials", "Invalid credentials", {
          context: "Admin login / credentials",
          description: "Copy the details or email them for support if sign-in keeps failing.",
        })
      } else {
        toast.success("Signed in successfully")
        globalThis.location.assign(result?.url || "/admin/dashboard")
      }
    } catch {
      setError("An error occurred. Please try again.")
      showAdminErrorToast(
        "An error occurred. Please try again.",
        "An error occurred. Please try again.",
        {
          context: "Admin login / submit",
        }
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card
      sx={{
        maxWidth: { xs: "100%", sm: 420 },
        width: "100%",
        mx: "auto",
        p: { xs: 0, sm: 2 },
        borderRadius: { xs: 3, sm: 4 },
        boxShadow: { xs: "0 4px 24px rgba(0,0,0,0.06)", sm: 1 },
        overflow: "hidden",
      }}
    >
      <CardContent
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: { xs: 1.5, sm: 2 },
          px: { xs: 2, sm: 3 },
          "&:last-child": { pb: { xs: 2, sm: 3 } },
        }}
      >
        <Box
          sx={{
            p: 1,
            bgcolor: "background.paper",
            borderRadius: 2,
            display: "flex",
            border: 1,
            borderColor: "divider",
          }}
        >
          <Box
            component="img"
            src="/logo.jpg"
            alt="Logo"
            sx={{ height: { xs: 40, sm: 48 }, width: "auto" }}
          />
        </Box>

        <Box sx={{ textAlign: "center", mb: 0.5 }}>
          <Typography
            variant="h5"
            component="h1"
            fontWeight="bold"
            sx={{ fontSize: { xs: "1.25rem", sm: "1.5rem" } }}
          >
            Welcome Back
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ fontSize: { xs: "0.78rem", sm: "0.875rem" } }}
          >
            Sign in to access the admin dashboard
          </Typography>
        </Box>

        {error && (
          <Alert severity="error" sx={{ width: "100%" }}>
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 2.5 }}
        >
          <TextField
            id="admin-login-email"
            name="email"
            label="Email"
            type="email"
            autoComplete="email"
            fullWidth
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <TextField
            id="admin-login-password"
            name="password"
            label="Password"
            type="password"
            autoComplete="current-password"
            fullWidth
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Box sx={{ display: "flex", justifyContent: "flex-end", mt: -1 }}>
            <MuiLink
              component={Link}
              href="/admin/forgot-password"
              underline="hover"
              variant="body2"
            >
              Forgot password?
            </MuiLink>
          </Box>

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <LoginIcon />}
          >
            {loading ? "Signing in..." : "Sign in"}
          </Button>

          <Typography variant="body2" align="center" color="text.secondary">
            Access is role-based. If you need an account, ask an owner or admin to create one for
            you.
          </Typography>
        </Box>
      </CardContent>
    </Card>
  )
}
