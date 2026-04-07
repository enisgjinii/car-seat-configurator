"use client"

import { Delete as DeleteIcon } from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"

import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton"
import EnhancedTable from "@/components/ui/EnhancedTable"
import { ADMIN_ROLE_LABELS, canManageCatalog, normalizeAdminRole } from "@/lib/admin-rbac"
import { showAdminErrorToast } from "@/lib/admin-toast"
import { adminFetchJson, handleAdminRequestError } from "@/lib/admin-utils"

interface Year {
  id: string
  year: number
}

export default function YearsPage() {
  const theme = useTheme()
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down("sm"))
  const router = useRouter()
  const { data: session, status } = useSession()
  const [years, setYears] = useState<Year[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [newYear, setNewYear] = useState("")
  const [formLoading, setFormLoading] = useState(false)
  const initialFetchDoneRef = useRef(false)

  const fetchYears = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminFetchJson<Year[]>("/api/years")
      setYears(data)
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to load years", { context: "Years / load list" })
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (status !== "authenticated" || initialFetchDoneRef.current) return
    initialFetchDoneRef.current = true
    void fetchYears()
  }, [fetchYears, status])

  const handleOpenDialog = () => {
    setNewYear("")
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setNewYear("")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      await adminFetchJson("/api/years", {
        method: "POST",
        body: JSON.stringify({ year: Number.parseInt(newYear) }),
      })

      toast.success("Year added successfully")
      await fetchYears()
      handleCloseDialog()
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to add year", { context: "Years / create year" })
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this year?")) return

    try {
      await adminFetchJson(`/api/years/${id}`, { method: "DELETE" })

      toast.success("Year moved to trash")
      await fetchYears()
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to move year to trash", {
        context: "Years / trash record",
      })
    }
  }

  const currentRole = normalizeAdminRole(session?.user?.role)
  const canEdit = canManageCatalog(currentRole)

  const columns = [
    { id: "year", label: "Year", align: "left" as const },
    ...(canEdit
      ? [
          {
            id: "actions",
            label: "Actions",
            align: "right" as const,
            render: (row: Year) => (
              <Tooltip title="Delete">
                <IconButton
                  onClick={() => handleDelete(row.id)}
                  color="error"
                  aria-label="Delete year"
                >
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            ),
          },
        ]
      : []),
  ]

  const yearStats = useMemo(() => {
    const numericYears = years.map((entry) => entry.year)

    return {
      total: years.length,
      newest: numericYears.length === 0 ? "-" : Math.max(...numericYears),
      oldest: numericYears.length === 0 ? "-" : Math.min(...numericYears),
    }
  }, [years])

  if (status === "loading" || loading) {
    return <AdminPageSkeleton variant="table" />
  }

  if (status !== "authenticated") {
    return null
  }

  return (
    <Box>
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h4" fontWeight={800}>
          Years
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Keep available model years clean and current so the storefront year picker stays useful.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
          gap: 1.5,
          mb: 2,
        }}
      >
        {[
          {
            label: "Total Years",
            value: yearStats.total,
            detail: "Visible in admin and storefront",
          },
          { label: "Newest", value: yearStats.newest, detail: "Latest year currently available" },
          { label: "Oldest", value: yearStats.oldest, detail: "Earliest year still supported" },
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

      <Alert severity="info" sx={{ mb: 2 }}>
        Years are shared catalog options, so even a small change here can affect every brand and
        model combination in the configurator.
      </Alert>

      {canEdit ? null : (
        <Alert severity="warning" sx={{ mb: 2 }}>
          You are signed in as a <strong>{ADMIN_ROLE_LABELS[currentRole]}</strong>. This page is
          read-only for your role.
        </Alert>
      )}

      <EnhancedTable
        title="Years"
        data={years}
        columns={columns}
        onAdd={canEdit ? handleOpenDialog : undefined}
        searchKeys={["year" as keyof Year]} // EnhancedTable handles converting toString for search logic
        isLoading={loading}
      />
      <Dialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        fullScreen={fullScreenDialog}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 4 },
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle sx={{ px: { xs: 2, sm: 3 }, pt: { xs: 2.5, sm: 3 }, pb: 1.5 }}>
          <Typography component="span" variant="h5" fontWeight={700} sx={{ display: "block" }}>
            Add New Year
          </Typography>
          <Typography component="p" variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            Add a model year to make it available across the configurator catalog.
          </Typography>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: 2 }}>
            <Box
              sx={{
                pt: 1,
                display: "flex",
                flexDirection: "column",
                gap: 2.5,
              }}
            >
              <Box
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 3,
                  p: { xs: 2, sm: 2.5 },
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="subtitle1" fontWeight={700}>
                  Year Details
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Use a four-digit year like 2024 or 2025.
                </Typography>

                <TextField
                  autoFocus
                  label="Year"
                  type="number"
                  fullWidth
                  required
                  value={newYear}
                  onChange={(e) => setNewYear(e.target.value)}
                  placeholder="2024"
                  helperText="This year will appear as an available option in admin setup."
                />
              </Box>

              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  borderRadius: 2.5,
                  bgcolor: "grey.100",
                  border: "1px dashed",
                  borderColor: "divider",
                }}
              >
                <Typography variant="body2" fontWeight={600}>
                  Quick tip
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  If you are adding a new production year, make sure the matching brands and models
                  are already set up too.
                </Typography>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              borderTop: "1px solid",
              borderColor: "divider",
              justifyContent: "space-between",
              alignItems: { xs: "stretch", sm: "center" },
              flexDirection: { xs: "column", sm: "row" },
              gap: 1.5,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              A valid year is required before saving.
            </Typography>
            <Box
              sx={{
                display: "flex",
                gap: 1.5,
                ml: { xs: 0, sm: "auto" },
                width: { xs: "100%", sm: "auto" },
              }}
            >
              <Button onClick={handleCloseDialog} color="inherit">
                Cancel
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={formLoading}
                sx={{ minWidth: 120 }}
              >
                {formLoading ? "Saving..." : "Save"}
              </Button>
            </Box>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
