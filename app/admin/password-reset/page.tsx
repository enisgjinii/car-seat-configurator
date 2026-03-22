"use client"

import {
  ContentCopy as ContentCopyIcon,
  LockReset as LockResetIcon,
  OpenInNew as OpenInNewIcon,
} from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton"
import {
  ADMIN_ROLE_LABELS,
  type AdminRole,
  canAccessPasswordReset,
  normalizeAdminRole,
} from "@/lib/admin-rbac"
import { showAdminErrorToast } from "@/lib/admin-toast"
import { adminFetchJson, handleAdminRequestError } from "@/lib/admin-utils"

type ForgotPasswordResponse = {
  message: string
  supportEmail?: string
  resetUrl?: string
}

interface AdminUserRecord {
  id: string
  name: string
  email: string
  role: AdminRole
}

export default function AdminPasswordResetPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const currentRole = normalizeAdminRole(session?.user?.role)
  const isAllowed = canAccessPasswordReset(session?.user?.email)
  const [email, setEmail] = useState("")
  const [selectedUserId, setSelectedUserId] = useState("")
  const [users, setUsers] = useState<AdminUserRecord[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [loading, setLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState("")
  const [resetUrl, setResetUrl] = useState("")
  const [supportEmail, setSupportEmail] = useState("")
  const initialUsersFetchDoneRef = useRef(false)
  let userSelectHelperText = "No users were loaded."

  if (loadingUsers) {
    userSelectHelperText = "Loading admin users..."
  } else if (users.length > 0) {
    userSelectHelperText = "Choosing a user will fill in their email below."
  }

  useEffect(() => {
    if (!email && session?.user?.email) {
      setEmail(session.user.email)
    }
  }, [email, session?.user?.email])

  useEffect(() => {
    if (status !== "authenticated" || !isAllowed || initialUsersFetchDoneRef.current) {
      return
    }

    initialUsersFetchDoneRef.current = true

    const loadUsers = async () => {
      setLoadingUsers(true)

      try {
        const payload = await adminFetchJson<{ items: AdminUserRecord[] }>("/api/admin/users")
        setUsers(payload.items ?? [])
      } catch (error) {
        if (handleAdminRequestError(error, router)) {
          return
        }

        showAdminErrorToast(error, "Failed to load users", {
          context: "Password reset / load users",
        })
      } finally {
        setLoadingUsers(false)
      }
    }

    void loadUsers()
  }, [isAllowed, router, status])

  const handleSubmit = async () => {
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
        throw new Error(data.error || "Failed to prepare password reset.")
      }

      setSuccessMessage(data.message)
      setResetUrl(data.resetUrl || "")
      setSupportEmail(data.supportEmail || "")
      toast.success("Password reset flow prepared")
    } catch (error) {
      showAdminErrorToast(error, "Failed to prepare password reset", {
        context: "Password reset / admin request",
      })
    } finally {
      setLoading(false)
    }
  }

  if (status === "loading" || loadingUsers) {
    return <AdminPageSkeleton variant="workspace" />
  }

  if (status !== "authenticated") {
    return null
  }

  if (!isAllowed) {
    return null
  }

  const selectedUser = users.find((user) => user.id === selectedUserId)

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h4" fontWeight={800}>
          Password Reset
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Owner-only tool for preparing a secure password reset for any admin account.
        </Typography>
        <Chip
          label={`Signed in as ${ADMIN_ROLE_LABELS[currentRole]}`}
          color="primary"
          size="small"
          sx={{ mt: 1.25 }}
        />
      </Box>

      <Alert severity="info">
        This uses the same secure reset flow as the public forgot-password endpoint, but keeps the
        process available inside the admin panel for owners.
      </Alert>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1.1fr) minmax(320px, 0.9fr)" },
          gap: 2,
        }}
      >
        <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
          <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
            <Stack spacing={2}>
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  Prepare Reset
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Pick an admin account from the list or enter an email manually.
                </Typography>
              </Box>

              <TextField
                select
                label="Select Admin User"
                fullWidth
                value={selectedUserId}
                onChange={(event) => {
                  const nextUserId = event.target.value
                  setSelectedUserId(nextUserId)
                  const nextUser = users.find((user) => user.id === nextUserId)
                  if (nextUser) {
                    setEmail(nextUser.email)
                  }
                }}
                helperText={userSelectHelperText}
                disabled={loadingUsers}
              >
                <MenuItem value="">Manual email entry</MenuItem>
                {users.map((user) => (
                  <MenuItem key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                label="Admin Email"
                type="email"
                autoComplete="email"
                fullWidth
                value={email}
                onChange={(event) => {
                  setSelectedUserId("")
                  setEmail(event.target.value)
                }}
              />

              {selectedUser ? (
                <Alert severity="info">
                  Reset target: <strong>{selectedUser.name}</strong> ({selectedUser.email}) with{" "}
                  <strong>{ADMIN_ROLE_LABELS[selectedUser.role]}</strong> access.
                </Alert>
              ) : null}

              <Button
                variant="contained"
                size="large"
                startIcon={<LockResetIcon />}
                disabled={loading || !email.trim()}
                onClick={() => void handleSubmit()}
                sx={{ alignSelf: "flex-start" }}
              >
                {loading ? "Preparing..." : "Prepare Reset"}
              </Button>
            </Stack>
          </CardContent>
        </Card>

        <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
          <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
            <Stack spacing={1.75}>
              <Box>
                <Typography variant="h6" fontWeight={800}>
                  Result
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Reset details and next steps will appear here after you submit an email.
                </Typography>
              </Box>

              {successMessage ? (
                <Alert severity="success">{successMessage}</Alert>
              ) : (
                <Alert severity="warning">No reset has been prepared yet.</Alert>
              )}

              {resetUrl ? (
                <Box
                  sx={{
                    p: 1.5,
                    borderRadius: 2.5,
                    bgcolor: "action.hover",
                    border: "1px solid",
                    borderColor: "divider",
                  }}
                >
                  <Typography variant="body2" fontWeight={700}>
                    Development reset link
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.75, wordBreak: "break-all" }}
                  >
                    {resetUrl}
                  </Typography>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1.5 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<ContentCopyIcon />}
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
                    <Button
                      size="small"
                      variant="contained"
                      startIcon={<OpenInNewIcon />}
                      onClick={() =>
                        globalThis.window.open(resetUrl, "_blank", "noopener,noreferrer")
                      }
                    >
                      Open Reset Page
                    </Button>
                  </Stack>
                </Box>
              ) : null}

              {supportEmail ? (
                <Typography variant="body2" color="text.secondary">
                  Production support contact: <strong>{supportEmail}</strong>
                </Typography>
              ) : null}
            </Stack>
          </CardContent>
        </Card>
      </Box>
    </Stack>
  )
}
