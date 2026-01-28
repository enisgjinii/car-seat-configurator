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
  CircularProgress,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemText,
  TextField,
  Typography,
} from "@mui/material"
import { useEffect, useState } from "react"
import { toast } from "sonner"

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

export default function SettingsPage() {
  const [envStatus, setEnvStatus] = useState<EnvStatus | null>(null)
  const [dbSettings, setDbSettings] = useState<DbSetting[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/settings")
      const data = await res.json()
      if (res.ok) {
        setEnvStatus(data.envStatus)
        setDbSettings(data.dbSettings)
      }
    } catch {
      toast.error("Failed to load settings")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSettings()
  }, [])

  const handleSaveSetting = async (key: string, value: string) => {
    setSaving(key)
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value }),
      })

      if (res.ok) {
        toast.success("Setting saved")
        fetchSettings()
      } else {
        throw new Error("Failed to save")
      }
    } catch {
      toast.error("Error saving setting")
    } finally {
      setSaving(null)
    }
  }

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <Typography variant="h4" fontWeight="bold" gutterBottom>
        Settings
      </Typography>

      <Grid container spacing={3}>
        {/* Environment Status */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardHeader
              title="System Configuration (.env)"
              subheader="Status of critical environment variables"
              avatar={<SettingsIcon color="primary" />}
            />
            <Divider />
            <CardContent>
              <List>
                {envStatus &&
                  Object.entries(envStatus).map(([key, isSet]) => (
                    <ListItem key={key}>
                      <ListItemText
                        primary={key}
                        secondary={isSet ? "Configured" : "Missing"}
                        primaryTypographyProps={{ fontWeight: "medium" }}
                      />
                      {isSet ? <CheckCircleIcon color="success" /> : <ErrorIcon color="error" />}
                    </ListItem>
                  ))}
              </List>
              {!envStatus?.GEMINI_API_KEY && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  AI Texture generation requires <strong>GEMINI_API_KEY</strong> to be set in
                  .env.local
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Dynamic App Settings */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardHeader title="App Configuration" subheader="Manage dynamic settings in database" />
            <Divider />
            <CardContent>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                <SettingInput
                  label="Contact Email"
                  settingKey="contact_email"
                  currentValue={dbSettings.find((s) => s.key === "contact_email")?.value || ""}
                  onSave={handleSaveSetting}
                  isSaving={saving === "contact_email"}
                />
                <SettingInput
                  label="Support Phone"
                  settingKey="support_phone"
                  currentValue={dbSettings.find((s) => s.key === "support_phone")?.value || ""}
                  onSave={handleSaveSetting}
                  isSaving={saving === "support_phone"}
                />
                <SettingInput
                  label="Gemini API Key (Backup if not in .env)"
                  settingKey="GEMINI_API_KEY"
                  currentValue={dbSettings.find((s) => s.key === "GEMINI_API_KEY")?.value || ""}
                  onSave={handleSaveSetting}
                  isSaving={saving === "GEMINI_API_KEY"}
                  type="password"
                />
                <SettingInput
                  label="Global Message / Alert"
                  settingKey="global_alert"
                  currentValue={dbSettings.find((s) => s.key === "global_alert")?.value || ""}
                  onSave={handleSaveSetting}
                  isSaving={saving === "global_alert"}
                  multiline
                  rows={3}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}

function SettingInput({
  label,
  settingKey,
  currentValue,
  onSave,
  isSaving,
  multiline = false,
  rows = 1,
  type = "text",
}: {
  label: string
  settingKey: string
  currentValue: string
  onSave: (key: string, value: string) => void
  isSaving: boolean
  multiline?: boolean
  rows?: number
  type?: string
}) {
  const [value, setValue] = useState(currentValue)

  useEffect(() => {
    setValue(currentValue)
  }, [currentValue])

  return (
    <Box>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        {label}
      </Typography>
      <Box sx={{ display: "flex", gap: 1 }}>
        <TextField
          fullWidth
          size="small"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          multiline={multiline}
          rows={rows}
          type={type}
        />
        <Button
          variant="contained"
          size="small"
          onClick={() => onSave(settingKey, value)}
          disabled={isSaving || value === currentValue}
          startIcon={isSaving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />}
        >
          Save
        </Button>
      </Box>
    </Box>
  )
}
