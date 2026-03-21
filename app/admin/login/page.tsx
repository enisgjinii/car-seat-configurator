"use client"

import { Login as LoginIcon } from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  TextField,
  Typography,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { signIn, useSession } from "next-auth/react"
import { useEffect, useState } from "react"
import { toast } from "sonner"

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
        toast.error("Invalid credentials")
      } else {
        toast.success("Signed in successfully")
        globalThis.location.assign(result?.url || "/admin/dashboard")
      }
    } catch {
      setError("An error occurred. Please try again.")
      toast.error("An error occurred. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card sx={{ maxWidth: 400, width: "100%", mx: "auto", p: 2 }}>
      <CardContent sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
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
          <Box component="img" src="/logo.jpg" alt="Logo" sx={{ height: 48, width: "auto" }} />
        </Box>

        <Box sx={{ textAlign: "center", mb: 1 }}>
          <Typography variant="h5" component="h1" fontWeight="bold">
            Welcome Back
          </Typography>
          <Typography variant="body2" color="text.secondary">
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
