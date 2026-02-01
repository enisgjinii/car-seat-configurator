"use client"

import { Delete as DeleteIcon, Edit as EditIcon } from "@mui/icons-material"
import {
  Box,
  Button,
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
} from "@mui/material"
import { useEffect, useState } from "react"
import { toast } from "sonner"

import EnhancedTable from "@/components/ui/EnhancedTable"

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
  const [models, setModels] = useState<Model[]>([])
  const [brands, setBrands] = useState<Brand[]>([])
  const [loading, setLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentModel, setCurrentModel] = useState<Partial<Model>>({})
  const [isEditing, setIsEditing] = useState(false)
  const [formLoading, setFormLoading] = useState(false)

  useEffect(() => {
    fetchModels()
    fetchBrands()
  }, [])

  const fetchModels = async () => {
    try {
      const res = await fetch("/api/models")
      const data = await res.json()
      if (res.ok) {
        setModels(data)
      }
    } catch {
      toast.error("Failed to load models")
    } finally {
      setLoading(false)
    }
  }

  const fetchBrands = async () => {
    try {
      const res = await fetch("/api/brands")
      const data = await res.json()
      if (res.ok) {
        setBrands(data)
      }
    } catch {
      toast.error("Failed to load brands")
    }
  }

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

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(currentModel),
      })

      if (!res.ok) throw new Error("Failed to save model")

      toast.success(`Model ${isEditing ? "updated" : "created"} successfully`)
      fetchModels()
      handleCloseDialog()
    } catch {
      toast.error("Error saving model")
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this model?")) return

    try {
      const res = await fetch(`/api/models/${id}`, { method: "DELETE" })
      if (!res.ok) throw new Error("Failed to delete")

      toast.success("Model deleted")
      fetchModels()
    } catch {
      toast.error("Error deleting model")
    }
  }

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
    {
      id: "actions",
      label: "Actions",
      align: "right" as const,
      render: (row: Model) => (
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
        title="Car Models"
        data={models}
        columns={columns}
        onAdd={() => handleOpenDialog()}
        searchKeys={["name", "slug", "brand_name" as keyof Model]}
        isLoading={loading}
      />

      <Dialog open={isDialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="sm">
        <DialogTitle>{isEditing ? "Edit Model" : "Add New Model"}</DialogTitle>
        <form onSubmit={handleSubmit}>
          <DialogContent>
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, pt: 1 }}>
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
                value={currentModel.name || ""}
                onChange={(e) => setCurrentModel({ ...currentModel, name: e.target.value })}
              />
              <TextField
                label="Slug"
                type="text"
                fullWidth
                required
                value={currentModel.slug || ""}
                onChange={(e) => setCurrentModel({ ...currentModel, slug: e.target.value })}
                helperText="Unique identifier (e.g. 3-series, c-class)"
              />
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
