"use client"

import {
  AdminPanelSettings as AdminPanelSettingsIcon,
  PersonAdd as PersonAddIcon,
  Save as SaveIcon,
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
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"

import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton"
import type { AdminRole } from "@/lib/admin-rbac"
import { ADMIN_ROLE_LABELS, ADMIN_ROLES, normalizeAdminRole } from "@/lib/admin-rbac"
import { showAdminErrorToast } from "@/lib/admin-toast"
import { adminFetchJson, handleAdminRequestError } from "@/lib/admin-utils"

interface AdminUserRecord {
  id: string
  name: string
  email: string
  role: AdminRole
  created_at: string
}

export default function UsersPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [users, setUsers] = useState<AdminUserRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "viewer" as AdminRole,
  })
  const [creatingUser, setCreatingUser] = useState(false)
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null)
  const initialFetchDoneRef = useRef(false)
  const currentRole = normalizeAdminRole(session?.user?.role)

  const fetchUsers = useCallback(async () => {
    setLoading(true)

    try {
      const payload = await adminFetchJson<{ items: AdminUserRecord[] }>("/api/admin/users")
      setUsers(payload.items ?? [])
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to load users", { context: "Users / load list" })
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (status !== "authenticated" || initialFetchDoneRef.current) return
    initialFetchDoneRef.current = true
    fetchUsers()
  }, [fetchUsers, status])

  const handleCreateUser = async () => {
    setCreatingUser(true)

    try {
      await adminFetchJson("/api/admin/users", {
        method: "POST",
        body: JSON.stringify(userForm),
      })

      toast.success("User created")
      setUserForm({ name: "", email: "", password: "", role: "viewer" })
      await fetchUsers()
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to create user", { context: "Users / create user" })
    } finally {
      setCreatingUser(false)
    }
  }

  const handleRoleUpdate = async (userId: string, role: AdminRole) => {
    setUpdatingUserId(userId)

    try {
      const payload = await adminFetchJson<{ role: AdminRole }>(`/api/admin/users/${userId}`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      })

      toast.success("Role updated")
      setUsers((previous) =>
        previous.map((user) => (user.id === userId ? { ...user, role: payload.role } : user))
      )
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to update role", { context: "Users / update role" })
      await fetchUsers()
    } finally {
      setUpdatingUserId(null)
    }
  }

  const userStats = useMemo(
    () => ({
      total: users.length,
      owners: users.filter((user) => user.role === "owner").length,
      admins: users.filter((user) => user.role === "admin").length,
      editorsAndViewers: users.filter((user) => user.role === "editor" || user.role === "viewer")
        .length,
    }),
    [users]
  )

  if (status === "loading" || loading) {
    return <AdminPageSkeleton variant="workspace" />
  }

  if (status !== "authenticated") {
    return null
  }

  return (
    <Stack spacing={2.5}>
      <Box>
        <Typography variant="h4" fontWeight={800}>
          Users
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Create admin accounts and assign the right role for each person who needs access.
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
          { label: "Total Users", value: userStats.total, detail: "Accounts with admin access" },
          { label: "Owners", value: userStats.owners, detail: "Full system control" },
          { label: "Admins", value: userStats.admins, detail: "Can manage settings" },
          {
            label: "Editor + Viewer",
            value: userStats.editorsAndViewers,
            detail: "Catalog-only or read-only access",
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

      <Alert severity="info">
        Reserved super admin accounts stay as <strong>Owner</strong> so at least one full-access
        account is always available.
      </Alert>

      <Grid container spacing={2.5}>
        <Grid size={{ xs: 12, lg: 5 }}>
          <Card sx={{ height: "100%" }}>
            <CardHeader
              title="Add User"
              subheader="Create the account with an initial password, then choose the minimum role they need."
              avatar={<PersonAddIcon color="primary" />}
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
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
                  fullWidth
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
                  fullWidth
                >
                  {creatingUser ? "Creating..." : "Create User"}
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 7 }}>
          <Card sx={{ height: "100%" }}>
            <CardHeader
              title="Role Access"
              subheader="Review each account and update access levels when responsibilities change."
              avatar={<AdminPanelSettingsIcon color="primary" />}
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              {users.length === 0 ? (
                <Alert severity="info">
                  No users found yet. Create the first one from this page.
                </Alert>
              ) : (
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
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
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
            fullWidth
            value={role}
            onChange={(event) => setRole(normalizeAdminRole(event.target.value))}
            disabled={isCurrentUser}
            sx={{ minWidth: { sm: 150 } }}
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
            sx={{ flexShrink: 0 }}
          >
            Save
          </Button>
        </Box>
      </Box>
    </Box>
  )
}
