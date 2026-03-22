"use client"

import {
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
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
  Stack,
  TextField,
  Typography,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useCallback, useEffect, useState } from "react"
import { toast } from "sonner"

import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton"
import { ADMIN_ROLE_LABELS, normalizeAdminRole } from "@/lib/admin-rbac"
import { showAdminErrorToast } from "@/lib/admin-toast"
import { adminFetchJson, handleAdminRequestError } from "@/lib/admin-utils"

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
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const currentRole = normalizeAdminRole(session?.user?.role)

  const fetchSettings = useCallback(async () => {
    try {
      const data = await adminFetchJson<{
        envStatus: EnvStatus
        dbSettings: DbSetting[]
      }>("/api/settings")
      setEnvStatus(data.envStatus)
      setDbSettings(data.dbSettings)
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to load settings", { context: "Settings / load page" })
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (status !== "authenticated") return

    setLoading(true)
    fetchSettings().catch(() => {
      // The fetcher already surfaces user-facing errors.
    })
  }, [fetchSettings, status])

  const handleSaveSetting = async (key: string, value: string) => {
    setSaving(key)
    try {
      await adminFetchJson("/api/settings", {
        method: "POST",
        body: JSON.stringify({ key, value }),
      })

      toast.success("Setting saved")
      await fetchSettings()
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Error saving setting", {
        context: `Settings / save ${key}`,
      })
    } finally {
      setSaving(null)
    }
  }

  if (status === "loading" || loading) {
    return <AdminPageSkeleton variant="workspace" />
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
          color="primary"
          size="small"
          sx={{ mt: 1.25 }}
        />
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            lg: "repeat(4, minmax(0, 1fr))",
          },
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
                      <Box sx={{ minWidth: 0 }}>
                        <Typography fontWeight={600}>{key}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {isSet ? "Configured and ready to use" : "Missing and needs attention"}
                        </Typography>
                      </Box>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: { xs: "flex-start", sm: "center" },
                          flexDirection: { xs: "column", sm: "row" },
                          gap: 1,
                        }}
                      >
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
    </Stack>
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
      <Box
        sx={{
          display: "flex",
          gap: 1,
          alignItems: multiline ? "stretch" : { xs: "stretch", sm: "center" },
          flexDirection: { xs: "column", sm: "row" },
        }}
      >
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
          sx={{ minWidth: 92, width: { xs: "100%", sm: "auto" } }}
        >
          Save
        </Button>
      </Box>
    </Box>
  )
}
