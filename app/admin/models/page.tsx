"use client"

import { Delete as DeleteIcon, Edit as EditIcon } from "@mui/icons-material"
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
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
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
import { adminFetchJson, handleAdminRequestError, slugifyIdentifier } from "@/lib/admin-utils"

interface Model {
  id: string
  name: string
  slug: string
  brand_id: string
  brand_name?: string
  seat_capacity?: number
}

interface Brand {
  id: string
  name: string
}

// Seat capacity options
const SEAT_CAPACITY_OPTIONS = [
  { value: 2, label: "2 Seats (Sports/Coupe)" },
  { value: 4, label: "4 Seats" },
  { value: 5, label: "5 Seats (Standard)" },
  { value: 7, label: "7 Seats (SUV/Minivan)" },
  { value: 8, label: "8 Seats" },
]

export default function ModelsPage() {
  const theme = useTheme()
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down("sm"))
  const router = useRouter()
  const { data: session, status } = useSession()
  const [models, setModels] = useState<Model[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentModel, setCurrentModel] = useState<Partial<Model>>({})
  const [isEditing, setIsEditing] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const initialFetchDoneRef = useRef(false)

  const fetchModels = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminFetchJson<Model[]>("/api/models")
      setModels(data)
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to load models", { context: "Models / load list" })
    } finally {
      setLoading(false)
    }
  }, [router])

  const fetchBrands = useCallback(async () => {
    try {
      const data = await adminFetchJson<Brand[]>("/api/brands")
      setBrands(data)
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to load brands", {
        context: "Models / load brand options",
      })
    }
  }, [router])

  useEffect(() => {
    if (status !== "authenticated" || initialFetchDoneRef.current) return
    initialFetchDoneRef.current = true
    Promise.all([fetchModels(), fetchBrands()]).catch(() => {
      // Individual loaders already show page-specific errors.
    })
  }, [fetchBrands, fetchModels, status])

  const handleOpenDialog = (model?: Model) => {
    if (model) {
      setCurrentModel(model)
      setIsEditing(true)
    } else {
      setCurrentModel({ name: "", slug: "", brand_id: "", seat_capacity: 5 })
      setIsEditing(false)
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setCurrentModel({})
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const url = isEditing ? `/api/models/${currentModel.id}` : "/api/models"
      const method = isEditing ? "PUT" : "POST"
      const payload = {
        ...currentModel,
        slug: slugifyIdentifier(currentModel.slug || currentModel.name || ""),
      }

      await adminFetchJson(url, {
        method,
        body: JSON.stringify(payload),
      })

      toast.success(`Model ${isEditing ? "updated" : "created"} successfully`)
      await fetchModels()
      handleCloseDialog()
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to save model", { context: "Models / save form" })
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this model?")) return

    try {
      await adminFetchJson(`/api/models/${id}`, { method: "DELETE" })

      toast.success("Model moved to trash")
      await fetchModels()
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to move model to trash", {
        context: "Models / trash record",
      })
    }
  }

  const currentRole = normalizeAdminRole(session?.user?.role)
  const canEdit = canManageCatalog(currentRole)

  const columns = [
    { id: "name", label: "Name", align: "left" as const },
    {
      id: "brand_name",
      label: "Brand",
      align: "left" as const,
      render: (row: Model) => row.brand_name || "-",
    },
    { id: "slug", label: "Slug", align: "left" as const },
    {
      id: "seat_capacity",
      label: "Seats",
      align: "center" as const,
      render: (row: Model) => (
        <Box
          sx={{
            display: "inline-flex",
            alignItems: "center",
            px: 1.5,
            py: 0.5,
            borderRadius: 2,
            bgcolor: row.seat_capacity === 7 ? "info.light" : "grey.100",
            color: row.seat_capacity === 7 ? "info.dark" : "text.secondary",
            fontWeight: 600,
            fontSize: 13,
          }}
        >
          {row.seat_capacity || 5}
        </Box>
      ),
    },
    ...(canEdit
      ? [
          {
            id: "actions",
            label: "Actions",
            align: "right" as const,
            render: (row: Model) => (
              <>
                <Tooltip title="Edit">
                  <IconButton
                    onClick={() => handleOpenDialog(row)}
                    color="primary"
                    aria-label="Edit model"
                  >
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton
                    onClick={() => handleDelete(row.id)}
                    color="error"
                    aria-label="Delete model"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </>
            ),
          },
        ]
      : []),
  ]

  const modelStats = useMemo(() => {
    const brandsCovered = new Set(models.map((model) => model.brand_id).filter(Boolean)).size
    const totalSeatCapacity = models.reduce((sum, model) => sum + (model.seat_capacity || 5), 0)

    return {
      total: models.length,
      brandsCovered,
      sevenSeat: models.filter((model) => (model.seat_capacity || 5) >= 7).length,
      averageSeats:
        models.length === 0 ? 0 : Math.round((totalSeatCapacity / models.length) * 10) / 10,
    }
  }, [models])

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
          Models
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Manage model names, brand relationships, and seat capacity so storefront packages stay
          accurate.
        </Typography>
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
          mb: 2,
        }}
      >
        {[
          { label: "Total Models", value: modelStats.total, detail: "Available across all brands" },
          {
            label: "Brands Covered",
            value: modelStats.brandsCovered,
            detail: "Brands with at least one model",
          },
          {
            label: "7+ Seat Models",
            value: modelStats.sevenSeat,
            detail: "Useful for SUV and van setups",
          },
          {
            label: "Average Seats",
            value: modelStats.averageSeats,
            detail: "Average seat capacity per model",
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

      <Alert severity="info" sx={{ mb: 2 }}>
        Seat capacity affects storefront package logic, so it is worth double-checking before you
        save a new model.
      </Alert>

      {canEdit ? null : (
        <Alert severity="warning" sx={{ mb: 2 }}>
          You are signed in as a <strong>{ADMIN_ROLE_LABELS[currentRole]}</strong>. This page is
          read-only for your role.
        </Alert>
      )}

      <EnhancedTable
        title="Car Models"
        data={models}
        columns={columns}
        onAdd={canEdit ? () => handleOpenDialog() : undefined}
        searchKeys={["name", "slug", "brand_name" as keyof Model]}
        isLoading={loading}
      />

      <Dialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        fullScreen={fullScreenDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 4 },
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle sx={{ px: { xs: 2, sm: 3 }, pt: { xs: 2.5, sm: 3 }, pb: 1.5 }}>
          <Typography component="span" variant="h5" fontWeight={700} sx={{ display: "block" }}>
            {isEditing ? "Edit Model" : "Add New Model"}
          </Typography>
          <Typography component="p" variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            Connect the model to the right brand, keep the slug tidy, and choose the seat count used
            by the configurator flow.
          </Typography>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ px: { xs: 2, sm: 3 }, pb: 2 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 1 }}>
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
                  Model Details
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Choose the brand first, then add the public model name and URL slug.
                </Typography>

                <FormControl fullWidth required>
                  <InputLabel id="brand-select-label">Brand</InputLabel>
                  <Select
                    labelId="brand-select-label"
                    id="brand-select"
                    value={currentModel.brand_id || ""}
                    label="Brand"
                    onChange={(e) => setCurrentModel({ ...currentModel, brand_id: e.target.value })}
                  >
                    {brands.map((brand) => (
                      <MenuItem key={brand.id} value={brand.id}>
                        {brand.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <TextField
                  label="Name"
                  type="text"
                  fullWidth
                  required
                  placeholder="3 Series"
                  value={currentModel.name || ""}
                  onChange={(e) => setCurrentModel({ ...currentModel, name: e.target.value })}
                  sx={{ mt: 2 }}
                />
                <TextField
                  label="Slug"
                  type="text"
                  fullWidth
                  required
                  placeholder="3-series"
                  value={currentModel.slug || ""}
                  onChange={(e) => setCurrentModel({ ...currentModel, slug: e.target.value })}
                  helperText="Use a simple identifier like 3-series or c-class."
                  sx={{ mt: 2 }}
                />
              </Box>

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
                  Seat Layout
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  This controls which package structure the configurator should expect.
                </Typography>

                <FormControl fullWidth required>
                  <InputLabel id="seat-capacity-label">Seat Capacity</InputLabel>
                  <Select
                    labelId="seat-capacity-label"
                    id="seat-capacity-select"
                    value={currentModel.seat_capacity || 5}
                    label="Seat Capacity"
                    onChange={(e) =>
                      setCurrentModel({ ...currentModel, seat_capacity: Number(e.target.value) })
                    }
                  >
                    {SEAT_CAPACITY_OPTIONS.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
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
                  If a model belongs to a large SUV or van family, double-check the seat count so
                  the seat preview stays accurate.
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
              Brand, name, slug, and seat capacity are required.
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
