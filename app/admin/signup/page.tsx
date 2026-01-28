"use client"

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
import { useState } from "react"

export default function AdminSignup() {
  const router = useRouter()
  const [formData, setFormData] = useState({ name: "", email: "", password: "" })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || "Something went wrong")
      }

      router.push("/admin/login")
    } catch (error_) {
      setError((error_ as Error).message)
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
            Create Account
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Join the team to manage the configurator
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
            label="Full Name"
            required
            fullWidth
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />

          <TextField
            label="Email"
            type="email"
            required
            fullWidth
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          />

          <TextField
            label="Password"
            type="password"
            required
            fullWidth
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            disabled={loading}
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : null}
          >
            {loading ? "Creating..." : "Create Account"}
          </Button>

          <Typography variant="body2" align="center" color="text.secondary">
            Already have an account?{" "}
            <MuiLink component={Link} href="/admin/login" underline="hover" fontWeight="medium">
              Login
            </MuiLink>
          </Typography>
        </Box>
      </CardContent>
    </Card>
  )
}
