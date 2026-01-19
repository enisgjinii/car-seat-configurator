"use client"

import { Delete as DeleteIcon, Edit as EditIcon } from "@mui/icons-material"
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Tooltip,
} from "@mui/material"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import EnhancedTable from "@/components/ui/EnhancedTable"
import ImageUrlInput from "@/components/ui/ImageUrlInput"

interface Brand {
  id: string
  name: string
  slug: string
  image_url?: string
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentBrand, setCurrentBrand] = useState<Partial<Brand>>({})
  const [isEditing, setIsEditing] = useState(false)
  const [formLoading, setFormLoading] = useState(false)

  const fetchBrands = async () => {
    setLoading(true)
    try {
      const res = await fetch("/api/brands")
      const data = await res.json()
      if (res.ok) {
        setBrands(data)
      } else {
        toast.error("Failed to fetch brands")
      }
    } catch (error) {
      toast.error("Error fetching brands")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchBrands()
  }, [])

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

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentBrand),
      })

      if (!res.ok) throw new Error("Failed to save brand")

      toast.success(`Brand ${isEditing ? "updated" : "created"} successfully`)
      fetchBrands()
      handleCloseDialog()
    } catch (error) {
      toast.error("Error saving brand")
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
      const res = await fetch(`/api/brands/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed to delete")

      toast.success("Brand and associated models deleted")
      fetchBrands()
    } catch (error) {
      toast.error("Error deleting brand")
    }
  }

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

  return (
    <Box>
      <EnhancedTable
        title="Brands"
        data={brands}
        columns={columns}
        onAdd={() => handleOpenDialog()}
        searchKeys={["name", "slug"]}
        isLoading={loading}
      />

      <Dialog open={isDialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>{isEditing ? "Edit Brand" : "Add New Brand"}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
              <TextField
                autoFocus
                label="Name"
                type="text"
                fullWidth
                required
                value={currentBrand.name || ""}
                onChange={(e) => setCurrentBrand({ ...currentBrand, name: e.target.value })}
              />
              <TextField
                label="Slug"
                type="text"
                fullWidth
                required
                value={currentBrand.slug || ""}
                onChange={(e) => setCurrentBrand({ ...currentBrand, slug: e.target.value })}
                helperText="Unique identifier for URL (e.g. bmw, mercedes-benz)"
              />
              <ImageUrlInput
                value={currentBrand.image_url || ""}
                onChange={(val) => setCurrentBrand({ ...currentBrand, image_url: val })}
                searchQuery={currentBrand.name} // Pass name to pre-fill search
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={handleCloseDialog} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={formLoading}>
              {formLoading ? "Saving..." : "Save"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  )
}
