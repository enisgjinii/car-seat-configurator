"use client"

import {
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
} from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Switch,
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
import {
  type MaterialCatalogItem,
  type MaterialPart,
  summarizeAllowedParts,
} from "@/lib/material-catalog"

const CATEGORY_OPTIONS = [
  { value: "seat", label: "Seat Material" },
  { value: "thread", label: "Thread Color" },
] as const

const CATEGORY_DESCRIPTIONS: Record<(typeof CATEGORY_OPTIONS)[number]["value"], string> = {
  seat: "Use this for center, side, or headrest upholstery choices.",
  thread: "Use this for stitching and accent thread selections.",
}

const PART_OPTIONS: Array<{ value: MaterialPart; label: string }> = [
  { value: "center", label: "Middle" },
  { value: "side", label: "Side" },
  { value: "head", label: "Headrest" },
  { value: "thread", label: "Thread" },
]

type MaterialFormState = Omit<MaterialCatalogItem, "id"> & { id?: string }
type AdminMaterialRow = MaterialCatalogItem & { id: string }

function getDefaultFormState(): MaterialFormState {
  return {
    material_key: "",
    legacy_id: "",
    category: "seat",
    design_id: "",
    design_name: "",
    option_name: "",
    option_code: "",
    texture_value: "",
    price: 0,
    sort_order: 0,
    is_active: true,
    allowed_parts: ["center", "side", "head"],
  }
}

function buildMaterialKey(form: MaterialFormState): string {
  const design = slugifyIdentifier(form.design_id || form.design_name)
  const option = slugifyIdentifier(form.legacy_id || form.option_code || form.option_name)
  return [design, option].filter(Boolean).join("-")
}

function renderMaterialSwatch(value: string) {
  const isTexture =
    value.startsWith("/") ||
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("data:image") ||
    value.startsWith("blob:")

  return (
    <Box
      sx={{
        width: 48,
        height: 48,
        borderRadius: 1.5,
        border: "1px solid",
        borderColor: "divider",
        bgcolor: isTexture ? "grey.100" : value || "grey.200",
        backgroundImage: isTexture ? `url(${value})` : "none",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    />
  )
}

export default function MaterialsPage() {
  const theme = useTheme()
  const fullScreenDialog = useMediaQuery(theme.breakpoints.down("sm"))
  const router = useRouter()
  const { data: session, status } = useSession()
  const [materials, setMaterials] = useState<AdminMaterialRow[]>([])
  const [categoryFilter, setCategoryFilter] = useState<"all" | "seat" | "thread">("all")
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "hidden">("all")
  const [loading, setLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(false)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [currentMaterial, setCurrentMaterial] = useState<MaterialFormState>(getDefaultFormState())
  const initialFetchDoneRef = useRef(false)

  const fetchMaterials = useCallback(async () => {
    setLoading(true)

    try {
      const response = await adminFetchJson<{ items: AdminMaterialRow[] }>(
        "/api/materials?includeAll=1"
      )
      setMaterials(response.items)
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to load materials", {
        context: "Materials / load catalog",
      })
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (status !== "authenticated" || initialFetchDoneRef.current) return
    initialFetchDoneRef.current = true
    fetchMaterials()
  }, [fetchMaterials, status])

  const handleOpenDialog = (material?: AdminMaterialRow) => {
    if (material) {
      setCurrentMaterial({
        ...material,
        legacy_id: material.legacy_id || material.material_key,
        allowed_parts: [...material.allowed_parts],
      })
      setIsEditing(true)
    } else {
      setCurrentMaterial(getDefaultFormState())
      setIsEditing(false)
    }

    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setCurrentMaterial(getDefaultFormState())
  }

  const handleAllowedPartToggle = (part: MaterialPart) => {
    setCurrentMaterial((previous) => {
      const exists = previous.allowed_parts.includes(part)
      const nextAllowedParts = exists
        ? previous.allowed_parts.filter((entry) => entry !== part)
        : [...previous.allowed_parts, part]

      return {
        ...previous,
        allowed_parts: nextAllowedParts,
      }
    })
  }

  const materialStats = useMemo(() => {
    const designGroups = new Set(materials.map((item) => `${item.category}:${item.design_id}`))

    return {
      total: materials.length,
      active: materials.filter((item) => item.is_active).length,
      seat: materials.filter((item) => item.category === "seat").length,
      thread: materials.filter((item) => item.category === "thread").length,
      designGroups: designGroups.size,
    }
  }, [materials])

  const filteredMaterials = useMemo(() => {
    return materials.filter((item) => {
      if (categoryFilter !== "all" && item.category !== categoryFilter) {
        return false
      }

      if (statusFilter === "active" && !item.is_active) {
        return false
      }

      if (statusFilter === "hidden" && item.is_active) {
        return false
      }

      return true
    })
  }, [categoryFilter, materials, statusFilter])

  const handleCategoryChange = (category: "seat" | "thread") => {
    setCurrentMaterial((previous) => ({
      ...previous,
      category,
      allowed_parts: category === "thread" ? ["thread"] : ["center", "side", "head"],
    }))
  }

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setFormLoading(true)

    try {
      const material_key = currentMaterial.material_key || buildMaterialKey(currentMaterial)
      const legacy_id = currentMaterial.legacy_id || slugifyIdentifier(currentMaterial.option_code)

      const payload = {
        ...currentMaterial,
        material_key,
        legacy_id,
        allowed_parts:
          currentMaterial.category === "thread"
            ? ["thread"]
            : currentMaterial.allowed_parts.filter((part) => part !== "thread"),
      }

      if (payload.allowed_parts.length === 0) {
        throw new Error("Select at least one visible part")
      }

      const url = isEditing ? `/api/materials/${currentMaterial.id}` : "/api/materials"
      const method = isEditing ? "PUT" : "POST"

      await adminFetchJson(url, {
        method,
        body: JSON.stringify(payload),
      })

      toast.success(`Material ${isEditing ? "updated" : "created"} successfully`)
      handleCloseDialog()
      await fetchMaterials()
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to save material", {
        context: "Materials / save form",
      })
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this material?")) return

    try {
      await adminFetchJson(`/api/materials/${id}`, { method: "DELETE" })
      toast.success("Material moved to trash")
      await fetchMaterials()
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }
      showAdminErrorToast(error, "Failed to move material to trash", {
        context: "Materials / trash record",
      })
    }
  }

  const currentRole = normalizeAdminRole(session?.user?.role)
  const canEdit = canManageCatalog(currentRole)

  const columns = [
    {
      id: "texture_value",
      label: "Preview",
      align: "left" as const,
      render: (row: AdminMaterialRow) => renderMaterialSwatch(row.texture_value),
    },
    {
      id: "option_name",
      label: "Material",
      align: "left" as const,
      render: (row: AdminMaterialRow) => (
        <Box>
          <Typography fontWeight={600}>{row.option_name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.option_code}
          </Typography>
        </Box>
      ),
    },
    {
      id: "design_name",
      label: "Design",
      align: "left" as const,
      render: (row: AdminMaterialRow) => (
        <Box>
          <Typography fontWeight={600}>{row.design_name}</Typography>
          <Typography variant="body2" color="text.secondary">
            {row.design_id}
          </Typography>
        </Box>
      ),
    },
    {
      id: "category",
      label: "Category",
      align: "center" as const,
      render: (row: AdminMaterialRow) => (
        <Chip
          label={row.category === "thread" ? "Thread" : "Seat"}
          color={row.category === "thread" ? "secondary" : "primary"}
          size="small"
        />
      ),
    },
    {
      id: "allowed_parts",
      label: "Visible On",
      align: "left" as const,
      render: (row: AdminMaterialRow) => summarizeAllowedParts(row.allowed_parts),
    },
    {
      id: "is_active",
      label: "Status",
      align: "center" as const,
      render: (row: AdminMaterialRow) => (
        <Chip
          label={row.is_active ? "Active" : "Hidden"}
          color={row.is_active ? "success" : "default"}
          size="small"
        />
      ),
    },
    {
      id: "price",
      label: "Price",
      align: "center" as const,
      render: (row: AdminMaterialRow) => `$${Number(row.price).toFixed(2)}`,
    },
    ...(canEdit
      ? [
          {
            id: "actions",
            label: "Actions",
            align: "right" as const,
            render: (row: AdminMaterialRow) => (
              <>
                <Tooltip title="Edit">
                  <IconButton
                    onClick={() => handleOpenDialog(row)}
                    color="primary"
                    aria-label="Edit material"
                  >
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton
                    onClick={() => row.id && handleDelete(row.id)}
                    color="error"
                    aria-label="Delete material"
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

  const visibleParts =
    currentMaterial.category === "thread"
      ? ["thread"]
      : PART_OPTIONS.filter((option) => option.value !== "thread").map((option) => option.value)

  function exportToCsv() {
    const headers = [
      "material_key",
      "legacy_id",
      "category",
      "design_id",
      "design_name",
      "option_name",
      "option_code",
      "texture_value",
      "price",
      "sort_order",
      "is_active",
      "allowed_parts",
    ]
    const rows = filteredMaterials.map((m) =>
      [
        m.material_key,
        m.legacy_id,
        m.category,
        m.design_id,
        m.design_name,
        m.option_name,
        m.option_code,
        m.texture_value,
        m.price,
        m.sort_order,
        m.is_active ? "true" : "false",
        Array.isArray(m.allowed_parts) ? m.allowed_parts.join("|") : "",
      ]
        .map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`)
        .join(",")
    )
    const csv = [headers.join(","), ...rows].join("\n")
    const blob = new Blob([csv], { type: "text/csv" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `materials-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported ${filteredMaterials.length} materials`)
  }

  if (status === "loading" || loading) {
    return <AdminPageSkeleton variant="table" />
  }

  if (status !== "authenticated") {
    return null
  }

  return (
    <Box>
      <Box
        sx={{
          mb: 2.5,
          display: "flex",
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
          flexDirection: { xs: "column", sm: "row" },
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Materials
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Organize seat and thread options, keep design groups clean, and control what shoppers
            can actually see.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<DownloadIcon />}
          onClick={exportToCsv}
          disabled={filteredMaterials.length === 0}
        >
          Export CSV
        </Button>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            xl: "repeat(5, minmax(0, 1fr))",
          },
          gap: 2,
          mb: 2,
        }}
      >
        {[
          { label: "All Materials", value: materialStats.total },
          { label: "Active", value: materialStats.active },
          { label: "Seat", value: materialStats.seat },
          { label: "Thread", value: materialStats.thread },
          { label: "Design Groups", value: materialStats.designGroups },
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
            </CardContent>
          </Card>
        ))}
      </Box>

      <Alert severity="info" sx={{ mb: 2 }}>
        Design groups are controlled by <strong>Category + Design ID + Design Name</strong>. Add
        multiple materials under the same design group to build a complete seat or thread set.
      </Alert>

      {canEdit ? null : (
        <Alert severity="warning" sx={{ mb: 2 }}>
          You are signed in as a <strong>{ADMIN_ROLE_LABELS[currentRole]}</strong>. This page is
          read-only for your role.
        </Alert>
      )}

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, mb: 2 }}>
        {[
          { label: "All Categories", value: "all" as const },
          { label: "Seat", value: "seat" as const },
          { label: "Thread", value: "thread" as const },
        ].map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            clickable
            color={categoryFilter === item.value ? "primary" : "default"}
            variant={categoryFilter === item.value ? "filled" : "outlined"}
            onClick={() => setCategoryFilter(item.value)}
          />
        ))}

        {[
          { label: "All Statuses", value: "all" as const },
          { label: "Active", value: "active" as const },
          { label: "Hidden", value: "hidden" as const },
        ].map((item) => (
          <Chip
            key={item.value}
            label={item.label}
            clickable
            color={statusFilter === item.value ? "secondary" : "default"}
            variant={statusFilter === item.value ? "filled" : "outlined"}
            onClick={() => setStatusFilter(item.value)}
          />
        ))}
      </Box>

      <EnhancedTable
        title="Materials"
        data={filteredMaterials}
        columns={columns}
        onAdd={canEdit ? () => handleOpenDialog() : undefined}
        searchKeys={[
          "option_name",
          "option_code",
          "design_name",
          "design_id",
          "material_key",
          "category",
        ]}
        isLoading={loading}
      />

      <Dialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        fullScreen={fullScreenDialog}
        fullWidth
        maxWidth="md"
        PaperProps={{
          sx: {
            borderRadius: { xs: 0, sm: 4 },
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle sx={{ px: { xs: 2, sm: 3 }, pt: { xs: 2.5, sm: 3 }, pb: 1.5 }}>
          <Typography component="span" variant="h5" fontWeight={700} sx={{ display: "block" }}>
            {isEditing ? "Edit Material" : "Add Material"}
          </Typography>
          <Typography
            component="p"
            variant="body2"
            color="text.secondary"
            sx={{ mt: 0.75, maxWidth: 560 }}
          >
            Fill in the basics, choose where it should appear, and use the live preview to double
            check the texture or color before saving.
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
                  Category
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Pick the type first so the rest of the form stays focused.
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                    gap: 1.5,
                  }}
                >
                  {CATEGORY_OPTIONS.map((option) => {
                    const isSelected = currentMaterial.category === option.value

                    return (
                      <Button
                        key={option.value}
                        type="button"
                        variant={isSelected ? "contained" : "outlined"}
                        color={isSelected ? "primary" : "inherit"}
                        onClick={() => handleCategoryChange(option.value)}
                        sx={{
                          justifyContent: "flex-start",
                          alignItems: "flex-start",
                          minHeight: 88,
                          px: 2,
                          py: 1.5,
                          borderRadius: 3,
                        }}
                      >
                        <Box sx={{ textAlign: "left" }}>
                          <Typography variant="subtitle2" fontWeight={700}>
                            {option.label}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{
                              mt: 0.5,
                              color: isSelected ? "inherit" : "text.secondary",
                              opacity: isSelected ? 0.9 : 1,
                            }}
                          >
                            {CATEGORY_DESCRIPTIONS[option.value]}
                          </Typography>
                        </Box>
                      </Button>
                    )
                  })}
                </Box>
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
                  Material Details
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Clear names and codes make the catalog much easier to manage later.
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                    gap: 2,
                  }}
                >
                  <TextField
                    label="Design ID"
                    fullWidth
                    required
                    placeholder="london"
                    value={currentMaterial.design_id}
                    onChange={(event) =>
                      setCurrentMaterial({
                        ...currentMaterial,
                        design_id: slugifyIdentifier(event.target.value),
                      })
                    }
                    helperText="Internal group key, for example london or threads."
                  />
                  <TextField
                    label="Design Name"
                    fullWidth
                    required
                    placeholder="London Collection"
                    value={currentMaterial.design_name}
                    onChange={(event) =>
                      setCurrentMaterial({ ...currentMaterial, design_name: event.target.value })
                    }
                  />
                </Box>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 1fr" },
                    gap: 2,
                    mt: 2,
                  }}
                >
                  <TextField
                    label="Material Name"
                    fullWidth
                    required
                    placeholder="Black Alcantara"
                    value={currentMaterial.option_name}
                    onChange={(event) =>
                      setCurrentMaterial({ ...currentMaterial, option_name: event.target.value })
                    }
                  />
                  <TextField
                    label="Material Code"
                    fullWidth
                    required
                    placeholder="ALC-BLK"
                    value={currentMaterial.option_code}
                    onChange={(event) =>
                      setCurrentMaterial({ ...currentMaterial, option_code: event.target.value })
                    }
                  />
                  <TextField
                    label="Legacy ID"
                    fullWidth
                    placeholder="Optional"
                    value={currentMaterial.legacy_id}
                    onChange={(event) =>
                      setCurrentMaterial({ ...currentMaterial, legacy_id: event.target.value })
                    }
                    helperText="Optional old ID for backwards compatibility."
                  />
                </Box>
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
                  Appearance & Pricing
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Add the visual value, then set the price and sort order if needed.
                </Typography>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: { xs: "1fr", md: "1.4fr 0.8fr 0.8fr" },
                    gap: 2,
                  }}
                >
                  <TextField
                    label="Texture or Color Value"
                    fullWidth
                    required
                    placeholder="#1f1f1f or /otomid-images/materials/..."
                    value={currentMaterial.texture_value}
                    onChange={(event) =>
                      setCurrentMaterial({ ...currentMaterial, texture_value: event.target.value })
                    }
                    helperText="Use a hex color or a texture path like /otomid-images/..."
                  />
                  <TextField
                    label="Price"
                    type="number"
                    fullWidth
                    value={currentMaterial.price}
                    onChange={(event) =>
                      setCurrentMaterial({
                        ...currentMaterial,
                        price: Number(event.target.value || 0),
                      })
                    }
                  />
                  <TextField
                    label="Sort Order"
                    type="number"
                    fullWidth
                    value={currentMaterial.sort_order}
                    onChange={(event) =>
                      setCurrentMaterial({
                        ...currentMaterial,
                        sort_order: Number(event.target.value || 0),
                      })
                    }
                  />
                </Box>

                <TextField
                  label="Material Key"
                  fullWidth
                  placeholder="Leave blank to auto-generate"
                  value={currentMaterial.material_key}
                  onChange={(event) =>
                    setCurrentMaterial({ ...currentMaterial, material_key: event.target.value })
                  }
                  helperText={`If you leave this empty, we will generate: ${buildMaterialKey(currentMaterial) || "design-option"}`}
                  sx={{ mt: 2 }}
                />

                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                    mt: 2,
                    p: 2,
                    borderRadius: 2.5,
                    bgcolor: "grey.50",
                    border: "1px dashed",
                    borderColor: "divider",
                  }}
                >
                  {renderMaterialSwatch(currentMaterial.texture_value)}
                  <Box>
                    <Typography variant="body2" fontWeight={700}>
                      Live preview
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Quick check for the current texture or color value before saving.
                    </Typography>
                  </Box>
                </Box>
              </Box>

              <Box
                sx={{
                  border: "1px solid",
                  borderColor: "divider",
                  borderRadius: 3,
                  p: 2.5,
                  bgcolor: "background.paper",
                }}
              >
                <Typography variant="subtitle1" fontWeight={700}>
                  Visibility
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Choose where customers can use this material and whether it should be visible
                  right away.
                </Typography>

                <Typography variant="body2" fontWeight={600} sx={{ mb: 1.25 }}>
                  Show this material on
                </Typography>
                <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                  {PART_OPTIONS.filter((option) => visibleParts.includes(option.value)).map(
                    (option) => {
                      const isSelected = currentMaterial.allowed_parts.includes(option.value)

                      return (
                        <Chip
                          key={option.value}
                          label={option.label}
                          clickable
                          color={isSelected ? "primary" : "default"}
                          variant={isSelected ? "filled" : "outlined"}
                          onClick={() => handleAllowedPartToggle(option.value)}
                          sx={{
                            borderRadius: 999,
                            px: 0.5,
                            height: 36,
                          }}
                        />
                      )
                    }
                  )}
                </Box>

                <Box
                  sx={{
                    mt: 2,
                    px: 2,
                    py: 1.5,
                    borderRadius: 2.5,
                    bgcolor: currentMaterial.is_active ? "rgba(56, 142, 60, 0.08)" : "grey.100",
                    border: "1px solid",
                    borderColor: currentMaterial.is_active ? "rgba(56, 142, 60, 0.24)" : "divider",
                  }}
                >
                  <FormControlLabel
                    sx={{ m: 0, alignItems: "flex-start" }}
                    control={
                      <Switch
                        checked={currentMaterial.is_active}
                        onChange={(event) =>
                          setCurrentMaterial({
                            ...currentMaterial,
                            is_active: event.target.checked,
                          })
                        }
                      />
                    }
                    label={
                      <Box>
                        <Typography variant="body1" fontWeight={600}>
                          Visible on the storefront
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Turn this off if you want to save the material now and publish it later.
                        </Typography>
                      </Box>
                    }
                  />
                </Box>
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
            <Typography variant="body2" color="text.secondary" sx={{ mr: { xs: 0, sm: 2 } }}>
              Required fields are marked automatically.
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
