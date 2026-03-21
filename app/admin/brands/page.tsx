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
  IconButton,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"

import EnhancedTable from "@/components/ui/EnhancedTable"
import ImageUrlInput from "@/components/ui/ImageUrlInput"
import { ADMIN_ROLE_LABELS, canManageCatalog, normalizeAdminRole } from "@/lib/admin-rbac"
import {
  adminFetchJson,
  AdminRequestError,
  getErrorMessage,
  slugifyIdentifier,
} from "@/lib/admin-utils"

interface Brand {
  id: string
  name: string
  slug: string
  image_url?: string
}

export default function BrandsPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentBrand, setCurrentBrand] = useState<Partial<Brand>>({})
  const [isEditing, setIsEditing] = useState(false)
  const [formLoading, setFormLoading] = useState(false)
  const initialFetchDoneRef = useRef(false)

  const fetchBrands = useCallback(async () => {
    setLoading(true)
    try {
      const data = await adminFetchJson<Brand[]>("/api/brands")
      setBrands(data)
    } catch (error) {
      if (error instanceof AdminRequestError && error.status === 401) {
        router.push("/admin/login")
        return
      }
      toast.error(getErrorMessage(error, "Failed to fetch brands"))
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (status !== "authenticated" || initialFetchDoneRef.current) return
    initialFetchDoneRef.current = true
    fetchBrands()
  }, [fetchBrands, status])

  const handleOpenDialog = (brand?: Brand) => {
    if (brand) {
      setCurrentBrand(brand)
      setIsEditing(true)
    } else {
      setCurrentBrand({ name: "", slug: "", image_url: "" })
      setIsEditing(false)
    }
    setIsDialogOpen(true)
  }

  const handleCloseDialog = () => {
    setIsDialogOpen(false)
    setCurrentBrand({})
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const url = isEditing ? `/api/brands/${currentBrand.id}` : "/api/brands"
      const method = isEditing ? "PUT" : "POST"
      const payload = {
        ...currentBrand,
        slug: slugifyIdentifier(currentBrand.slug || currentBrand.name || ""),
      }

      await adminFetchJson(url, {
        method,
        body: JSON.stringify(payload),
      })

      toast.success(`Brand ${isEditing ? "updated" : "created"} successfully`)
      fetchBrands()
      handleCloseDialog()
    } catch (error) {
      if (error instanceof AdminRequestError && error.status === 401) {
        router.push("/admin/login")
        return
      }
      toast.error(getErrorMessage(error, "Failed to save brand"))
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    // Logic: Cascading delete warning
    if (
      !confirm(
        "WARNING: Deleting this brand will also delete ALL associated Models.\n\nAre you sure you want to continue?"
      )
    )
      return

    try {
      await adminFetchJson(`/api/brands/${id}`, { method: "DELETE" })

      toast.success("Brand and associated models deleted")
      fetchBrands()
    } catch (error) {
      if (error instanceof AdminRequestError && error.status === 401) {
        router.push("/admin/login")
        return
      }
      toast.error(getErrorMessage(error, "Failed to delete brand"))
    }
  }

  const currentRole = normalizeAdminRole(session?.user?.role)
  const canEdit = canManageCatalog(currentRole)

  const columns = [
    { id: "name", label: "Name", align: "left" as const },
    { id: "slug", label: "Slug", align: "left" as const },
    {
      id: "image_url",
      label: "Image",
      align: "left" as const,
      render: (row: Brand) =>
        row.image_url ? (
          <Box
            component="img"
            src={row.image_url}
            alt={row.name}
            sx={{
              width: 40,
              height: 40,
              objectFit: "contain",
              borderRadius: 1,
              bgcolor: "background.paper",
              border: 1,
              borderColor: "divider",
            }}
          />
        ) : (
          "-"
        ),
    },
    ...(canEdit
      ? [
          {
            id: "actions",
            label: "Actions",
            align: "right" as const,
            render: (row: Brand) => (
              <>
                <Tooltip title="Edit">
                  <IconButton onClick={() => handleOpenDialog(row)} color="primary">
                    <EditIcon />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Delete">
                  <IconButton onClick={() => handleDelete(row.id)} color="error">
                    <DeleteIcon />
                  </IconButton>
                </Tooltip>
              </>
            ),
          },
        ]
      : []),
  ]

  const brandStats = useMemo(
    () => ({
      total: brands.length,
      withLogos: brands.filter((brand) => !!brand.image_url).length,
      withoutLogos: brands.filter((brand) => !brand.image_url).length,
    }),
    [brands]
  )

  if (status === "loading") {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
        <Typography color="text.secondary">Loading brands...</Typography>
      </Box>
    )
  }

  if (status !== "authenticated") {
    return null
  }

  return (
    <Box>
      <Box sx={{ mb: 2.5 }}>
        <Typography variant="h4" fontWeight={800}>
          Brands
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Manage storefront brand names, clean slugs, and the logos used across the catalog.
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
          { label: "Total Brands", value: brandStats.total, detail: "Available in the catalog" },
          { label: "With Logos", value: brandStats.withLogos, detail: "Ready for storefront use" },
          {
            label: "Missing Logos",
            value: brandStats.withoutLogos,
            detail: "Could use an image for a cleaner UI",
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
        Deleting a brand also deletes all associated models, so it is best to treat brand cleanup as
        a catalog-wide change.
      </Alert>

      {canEdit ? null : (
        <Alert severity="warning" sx={{ mb: 2 }}>
          You are signed in as a <strong>{ADMIN_ROLE_LABELS[currentRole]}</strong>. This page is
          read-only for your role.
        </Alert>
      )}

      <EnhancedTable
        title="Brands"
        data={brands}
        columns={columns}
        onAdd={canEdit ? () => handleOpenDialog() : undefined}
        searchKeys={["name", "slug"]}
        isLoading={loading}
      />

      <Dialog
        open={isDialogOpen}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 4,
            overflow: "hidden",
          },
        }}
      >
        <DialogTitle sx={{ px: 3, pt: 3, pb: 1.5 }}>
          <Typography component="span" variant="h5" fontWeight={700} sx={{ display: "block" }}>
            {isEditing ? "Edit Brand" : "Add New Brand"}
          </Typography>
          <Typography component="p" variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
            Keep names and slugs tidy, then add a logo so the brand looks polished in admin and on
            the storefront.
          </Typography>
        </DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent sx={{ px: 3, pb: 2 }}>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 1 }}>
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
                  Brand Details
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Use the public brand name and a simple URL-friendly slug.
                </Typography>

                <TextField
                  autoFocus
                  label="Name"
                  type="text"
                  fullWidth
                  required
                  placeholder="BMW"
                  value={currentBrand.name || ""}
                  onChange={(e) => setCurrentBrand({ ...currentBrand, name: e.target.value })}
                />
                <TextField
                  label="Slug"
                  type="text"
                  fullWidth
                  required
                  placeholder="bmw"
                  value={currentBrand.slug || ""}
                  onChange={(e) => setCurrentBrand({ ...currentBrand, slug: e.target.value })}
                  helperText="Leave this close to the brand name, or edit it manually when needed."
                  sx={{ mt: 2 }}
                />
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
                  Visual Identity
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                  Add a logo image to make the admin list and storefront selection feel more
                  complete.
                </Typography>

                <ImageUrlInput
                  value={currentBrand.image_url || ""}
                  onChange={(val) => setCurrentBrand({ ...currentBrand, image_url: val })}
                  searchQuery={currentBrand.name}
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
                  Square or transparent logos usually look best in the admin table and brand picker.
                </Typography>
              </Box>
            </Box>
          </DialogContent>
          <DialogActions
            sx={{
              px: 3,
              py: 2,
              borderTop: "1px solid",
              borderColor: "divider",
              justifyContent: "space-between",
              gap: 2,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              Name and slug are required before saving.
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, ml: "auto" }}>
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
