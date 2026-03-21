"use client"

import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  PersonAdd as PersonAddIcon,
  Save as SaveIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import type { AdminRole } from "@/lib/admin-rbac"
import {
  ADMIN_ROLE_LABELS,
  ADMIN_ROLES,
  canManageUsers,
  normalizeAdminRole,
} from "@/lib/admin-rbac"

interface EnvStatus {
  POSTGRES_URL: boolean
  GEMINI_API_KEY: boolean
  NEXTAUTH_SECRET: boolean
  NEXTAUTH_URL: boolean
}

interface DbSetting {
  key: string
  value: string
  updated_at: string
}

interface SettingFieldConfig {
  label: string
  settingKey: string
  description: string
  placeholder?: string
  type?: string
  multiline?: boolean
  rows?: number
}

interface AdminUserRecord {
  id: string
  name: string
  email: string
  role: AdminRole
  created_at: string
}

const SETTING_FIELDS: SettingFieldConfig[] = [
  {
    label: "Contact Email",
    settingKey: "contact_email",
    description: "Shown anywhere customers need a direct support email.",
    placeholder: "support@example.com",
  },
  {
    label: "Support Phone",
    settingKey: "support_phone",
    description: "Used for quick contact and order support messaging.",
    placeholder: "+1 555 123 4567",
  },
  {
    label: "Gemini API Key (Backup if not in .env)",
    settingKey: "GEMINI_API_KEY",
    description: "Optional fallback for AI features when the server env key is missing.",
    type: "password",
  },
  {
    label: "Global Message / Alert",
    settingKey: "global_alert",
    description: "Useful for maintenance notices, promos, or temporary store messages.",
    multiline: true,
    rows: 3,
    placeholder: "Add a short message shown across the app.",
  },
] as const

export default function SettingsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [envStatus, setEnvStatus] = useState<EnvStatus | null>(null)
  const [dbSettings, setDbSettings] = useState<DbSetting[]>([])
  const [users, setUsers] = useState<AdminUserRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "viewer" as AdminRole,
  })
  const [creatingUser, setCreatingUser] = useState(false)
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)
  const currentRole = normalizeAdminRole(session?.user?.role)
  const showUserManagement = canManageUsers(currentRole)

  const fetchSettings = useCallback(async () => {
    try {
      const res = await fetch("/api/settings")
      const data = await res.json()
      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          router.push(res.status === 403 ? "/admin/unauthorized" : "/admin/login")
          return
        }
        throw new Error(data.error || "Failed to load settings")
      }

      setEnvStatus(data.envStatus)
      setDbSettings(data.dbSettings)
    } catch (error) {
      toast.error((error as Error).message)
    } finally {
      setLoading(false)
    }
  }, [router])

  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/users", { cache: "no-store" })
      const payload = await response.json()

      if (!response.ok) {
        if (response.status === 401 || response.status === 403) {
          router.push(response.status === 403 ? "/admin/unauthorized" : "/admin/login")
          return
        }
        throw new Error(payload.error || "Failed to load users")
      }

      setUsers(payload.items ?? [])
    } catch (error) {
      toast.error((error as Error).message)
    }
  }, [router])

  useEffect(() => {
    if (status !== "authenticated") return

    setLoading(true)
    Promise.all([fetchSettings(), showUserManagement ? fetchUsers() : Promise.resolve()]).catch(
      () => {
        // Individual fetchers already surface errors.
      }
    )
  }, [fetchSettings, fetchUsers, showUserManagement, status])

  const handleSaveSetting = async (key: string, value: string) => {
    setSaving(key)
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      })

      if (!res.ok) {
        if (res.status === 401 || res.status === 403) {
          router.push(res.status === 403 ? "/admin/unauthorized" : "/admin/login")
          return
        }
        throw new Error("Failed to save")
      }

      toast.success("Setting saved")
      fetchSettings()
    } catch {
      toast.error("Error saving setting")
    } finally {
      setSaving(null)
    }
  }

  const handleCreateUser = async () => {
    setCreatingUser(true)

    try {
      const response = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userForm),
      })
      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || "Failed to create user")
      }

      toast.success("User created")
      setUserForm({ name: "", email: "", password: "", role: "viewer" })
      fetchUsers()
    } catch (error) {
      toast.error((error as Error).message)
    } finally {
      setCreatingUser(false)
    }
  }

  const handleRoleUpdate = async (userId: string, role: AdminRole) => {
    setUpdatingUserId(userId)

    try {
      const response = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      })
      const payload = await response.json()

      if (!response.ok) {
        throw new Error(payload.error || "Failed to update role")
      }

      toast.success("Role updated")
      setUsers((previous) =>
        previous.map((user) => (user.id === userId ? { ...user, role: payload.role } : user))
      )
    } catch (error) {
      toast.error((error as Error).message)
      fetchUsers()
    } finally {
      setUpdatingUserId(null)
    }
  }

  if (status === "loading" || loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (status !== "authenticated") {
    return null
  }

  const configuredEnvCount = envStatus ? Object.values(envStatus).filter(Boolean).length : 0
  const missingEnvCount = envStatus ? Object.values(envStatus).filter((value) => !value).length : 0

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h4" fontWeight={800}>
          Settings
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Review environment health and manage the small set of dynamic values used across the app.
        </Typography>
        <Chip
          label={`Signed in as ${ADMIN_ROLE_LABELS[currentRole]}`}
          color={showUserManagement ? "primary" : "default"}
          size="small"
          sx={{ mt: 1.25 }}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", lg: "repeat(4, minmax(0, 1fr))" },
          gap: 1.5,
        }}
      >
        {[
          {
            label: "Env Ready",
            value: configuredEnvCount,
            detail: "Critical variables configured",
          },
          { label: "Env Missing", value: missingEnvCount, detail: "Items still needing attention" },
          {
            label: "Dynamic Settings",
            value: dbSettings.length,
            detail: "Database-backed app values",
          },
          {
            label: "AI Status",
            value: envStatus?.GEMINI_API_KEY ? "Ready" : "Check",
            detail: "Texture generation dependency",
          },
        ].map((item) => (
          <Card
            key={item.label}
            sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}
          >
            <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
              <Typography variant="body2" color="text.secondary">
                {item.label}
              </Typography>
              <Typography variant="h5" fontWeight={800} sx={{ mt: 0.75 }}>
                {item.value}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                {item.detail}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: "100%" }}>
            <CardHeader
              title="System Configuration (.env)"
              subheader="Status of critical environment variables used by admin and storefront features."
              avatar={<SettingsIcon color="primary" />}
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack spacing={1.25}>
                {envStatus &&
                  Object.entries(envStatus).map(([key, isSet]) => (
                    <Box
                      key={key}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1.5,
                        p: 1.5,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        bgcolor: "background.paper",
                      }}
                    >
                      <Box>
                        <Typography fontWeight={600}>{key}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {isSet ? "Configured and ready to use" : "Missing and needs attention"}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <Chip
                          label={isSet ? "Ready" : "Missing"}
                          color={isSet ? "success" : "error"}
                          variant={isSet ? "filled" : "outlined"}
                          size="small"
                        />
                        {isSet ? <CheckCircleIcon color="success" /> : <ErrorIcon color="error" />}
                      </Box>
                    </Box>
                  ))}
              </Stack>

              {!envStatus?.GEMINI_API_KEY && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  AI Texture generation requires <strong>GEMINI_API_KEY</strong> to be set in
                  .env.local
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ height: "100%" }}>
            <CardHeader
              title="App Configuration"
              subheader="Manage editable settings stored in the database."
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack spacing={1.5}>
                {SETTING_FIELDS.map((field) => (
                  <SettingInput
                    key={field.settingKey}
                    label={field.label}
                    description={field.description}
                    settingKey={field.settingKey}
                    currentValue={
                      dbSettings.find((setting) => setting.key === field.settingKey)?.value || ""
                    }
                    onSave={handleSaveSetting}
                    isSaving={saving === field.settingKey}
                    multiline={field.multiline}
                    rows={field.rows}
                    type={field.type}
                    placeholder={field.placeholder}
                  />
                ))}
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {showUserManagement ? (
        <Card>
          <CardHeader
            title="User Access"
            subheader="Create admin users and assign the correct role for each person."
            avatar={<PersonAddIcon color="primary" />}
            titleTypographyProps={{ fontWeight: 700 }}
          />
          <Divider />
          <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
            <Grid container spacing={2.5}>
              <Grid size={{ xs: 12, lg: 5 }}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    border: "1px solid",
                    borderColor: "divider",
                    bgcolor: "background.paper",
                  }}
                >
                  <Typography variant="subtitle1" fontWeight={700}>
                    Add User
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                    Create the account with an initial password, then assign the minimum role they
                    need.
                  </Typography>

                  <Stack spacing={1.5}>
                    <TextField
                      label="Full Name"
                      value={userForm.name}
                      onChange={(event) =>
                        setUserForm((previous) => ({ ...previous, name: event.target.value }))
                      }
                    />
                    <TextField
                      label="Email"
                      type="email"
                      value={userForm.email}
                      onChange={(event) =>
                        setUserForm((previous) => ({ ...previous, email: event.target.value }))
                      }
                    />
                    <TextField
                      label="Temporary Password"
                      type="password"
                      value={userForm.password}
                      onChange={(event) =>
                        setUserForm((previous) => ({ ...previous, password: event.target.value }))
                      }
                    />
                    <Select
                      value={userForm.role}
                      onChange={(event) =>
                        setUserForm((previous) => ({
                          ...previous,
                          role: normalizeAdminRole(event.target.value),
                        }))
                      }
                    >
                      {ADMIN_ROLES.map((role) => (
                        <MenuItem key={role} value={role}>
                          {ADMIN_ROLE_LABELS[role]}
                        </MenuItem>
                      ))}
                    </Select>
                    <Button
                      variant="contained"
                      onClick={handleCreateUser}
                      disabled={
                        creatingUser ||
                        !userForm.name.trim() ||
                        !userForm.email.trim() ||
                        !userForm.password.trim()
                      }
                    >
                      {creatingUser ? "Creating..." : "Create User"}
                    </Button>
                  </Stack>
                </Box>
              </Grid>

              <Grid size={{ xs: 12, lg: 7 }}>
                <Stack spacing={1.25}>
                  {users.map((user) => (
                    <UserRoleCard
                      key={`${user.id}:${user.role}`}
                      user={user}
                      isCurrentUser={session?.user?.id === user.id}
                      isSaving={updatingUserId === user.id}
                      onSave={handleRoleUpdate}
                    />
                  ))}
                </Stack>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ) : (
        <Alert severity="info">User and role management is reserved for owner accounts.</Alert>
      )}
    </Stack>
  )
}

function UserRoleCard({
  user,
  isCurrentUser,
  isSaving,
  onSave,
}: {
  user: AdminUserRecord
  isCurrentUser: boolean
  isSaving: boolean
  onSave: (userId: string, role: AdminRole) => Promise<void>
}) {
  const [role, setRole] = useState<AdminRole>(user.role)

  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 1.5,
          flexDirection: { xs: "column", sm: "row" },
        }}
      >
        <Box>
          <Typography fontWeight={700}>{user.name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {user.email}
          </Typography>
          {isCurrentUser ? (
            <Typography variant="caption" color="text.secondary">
              Current signed-in account
            </Typography>
          ) : null}
        </Box>

        <Box sx={{ display: "flex", gap: 1, width: { xs: "100%", sm: "auto" } }}>
          <Select
            size="small"
            value={role}
            onChange={(event) => setRole(normalizeAdminRole(event.target.value))}
            disabled={isCurrentUser}
            sx={{ minWidth: 150 }}
          >
            {ADMIN_ROLES.map((item) => (
              <MenuItem key={item} value={item}>
                {ADMIN_ROLE_LABELS[item]}
              </MenuItem>
            ))}
          </Select>
          <Button
            variant="contained"
            size="small"
            onClick={() => onSave(user.id, role)}
            disabled={isCurrentUser || isSaving || role === user.role}
            startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
          >
            Save
          </Button>
        </Box>
      </Box>
    </Box>
  )
}

function SettingInput({
  label,
  description,
  settingKey,
  currentValue,
  onSave,
  isSaving,
  multiline = false,
  rows = 1,
  type = "text",
  placeholder,
}: {
  label: string
  description?: string
  settingKey: string
  currentValue: string
  onSave: (key: string, value: string) => void
  isSaving: boolean
  multiline?: boolean
  rows?: number
  type?: string
  placeholder?: string
}) {
  const [value, setValue] = useState(currentValue)

  useEffect(() => {
    setValue(currentValue)
  }, [currentValue])

  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: 2.5,
        border: "1px solid",
        borderColor: "divider",
        bgcolor: "background.paper",
      }}
    >
      <Typography variant="body2" fontWeight={700}>
        {label}
      </Typography>
      {description ? (
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.25 }}>
          {description}
        </Typography>
      ) : null}
      <Box sx={{ display: "flex", gap: 1, alignItems: multiline ? "stretch" : "center" }}>
        <TextField
          fullWidth
          size="small"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          multiline={multiline}
          rows={rows}
          type={type}
          placeholder={placeholder}
        />
        <Button
          variant="contained"
          size="small"
          onClick={() => onSave(settingKey, value)}
          disabled={isSaving || value === currentValue}
          startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
          sx={{ minWidth: 92 }}
        >
          Save
        </Button>
      </Box>
    </Box>
  )
}
