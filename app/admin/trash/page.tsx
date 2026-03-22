"use client"

import { RestoreFromTrash as RestoreFromTrashIcon } from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from "@mui/material"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { toast } from "sonner"

import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton"
import { ADMIN_ROLE_LABELS, canManageCatalog, normalizeAdminRole } from "@/lib/admin-rbac"
import { showAdminErrorToast } from "@/lib/admin-toast"
import { adminFetchJson, handleAdminRequestError } from "@/lib/admin-utils"

type TrashEntity = "brands" | "models" | "years" | "materials"

interface TrashItem {
  entity: TrashEntity
  id: string
  title: string
  subtitle: string
  deleted_at: string
}

interface TrashSection {
  entity: TrashEntity
  label: string
  items: TrashItem[]
}

export default function TrashPage() {
  const router = useRouter()
  const { data: session, status } = useSession()
  const currentRole = normalizeAdminRole(session?.user?.role)
  const canRestore = canManageCatalog(currentRole)

  const [sections, setSections] = useState<TrashSection[]>([])
  const [loading, setLoading] = useState(true)
  const [restoringId, setRestoringId] = useState<string | null>(null)
  const initialFetchDoneRef = useRef(false)

  const fetchTrash = useCallback(async () => {
    setLoading(true)

    try {
      const response = await adminFetchJson<{ sections: TrashSection[] }>("/api/admin/trash")
      setSections(response.sections)
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }

      showAdminErrorToast(error, "Failed to load trash", {
        context: "Trash / load list",
      })
    } finally {
      setLoading(false)
    }
  }, [router])

  useEffect(() => {
    if (status !== "authenticated" || initialFetchDoneRef.current) return
    initialFetchDoneRef.current = true
    void fetchTrash()
  }, [fetchTrash, status])

  const handleRestore = async (item: TrashItem) => {
    setRestoringId(item.id)

    try {
      const response = await adminFetchJson<{ message: string }>("/api/admin/trash", {
        method: "POST",
        body: JSON.stringify({
          entity: item.entity,
          id: item.id,
        }),
      })

      toast.success(response.message || "Item restored")
      await fetchTrash()
    } catch (error) {
      if (handleAdminRequestError(error, router)) {
        return
      }

      showAdminErrorToast(error, "Failed to restore item", {
        context: "Trash / restore item",
      })
    } finally {
      setRestoringId(null)
    }
  }

  const trashStats = useMemo(() => {
    const total = sections.reduce((sum, section) => sum + section.items.length, 0)

    return {
      total,
      brands: sections.find((section) => section.entity === "brands")?.items.length ?? 0,
      models: sections.find((section) => section.entity === "models")?.items.length ?? 0,
      years: sections.find((section) => section.entity === "years")?.items.length ?? 0,
      materials: sections.find((section) => section.entity === "materials")?.items.length ?? 0,
    }
  }, [sections])
  const isTrashEmpty = sections.every((section) => section.items.length === 0)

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
          Trash
        </Typography>
        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
          Deleted catalog items land here first, so you can restore them before anything is lost.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(4, minmax(0, 1fr))" },
          gap: 1.5,
          mb: 2,
        }}
      >
        {[
          { label: "Total In Trash", value: trashStats.total },
          { label: "Brands", value: trashStats.brands },
          { label: "Models", value: trashStats.models },
          { label: "Materials + Years", value: trashStats.materials + trashStats.years },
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

      {canRestore ? null : (
        <Alert severity="warning" sx={{ mb: 2 }}>
          You are signed in as a <strong>{ADMIN_ROLE_LABELS[currentRole]}</strong>. This page is
          visible, but only editors and above can restore trashed records.
        </Alert>
      )}

      <Alert severity="info" sx={{ mb: 2 }}>
        Restoring a trashed record brings it back into the normal admin lists and storefront data
        flows.
      </Alert>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : null}

      {!loading && isTrashEmpty ? (
        <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
          <CardContent>
            <Typography fontWeight={700}>Trash is empty</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Deleted brands, models, years, and materials will appear here.
            </Typography>
          </CardContent>
        </Card>
      ) : null}

      {!loading && !isTrashEmpty ? (
        <Stack spacing={2}>
          {sections.map((section) => (
            <Card
              key={section.entity}
              sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}
            >
              <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                    mb: 1.5,
                  }}
                >
                  <Typography variant="h6" fontWeight={700}>
                    {section.label}
                  </Typography>
                  <Chip size="small" label={section.items.length} />
                </Box>

                {section.items.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No trashed {section.label.toLowerCase()}.
                  </Typography>
                ) : (
                  <Stack spacing={1.1}>
                    {section.items.map((item) => (
                      <Box
                        key={item.id}
                        sx={{
                          display: "flex",
                          alignItems: { xs: "stretch", sm: "center" },
                          justifyContent: "space-between",
                          gap: 1.5,
                          flexDirection: { xs: "column", sm: "row" },
                          p: 1.4,
                          borderRadius: 2,
                          bgcolor: "background.paper",
                          border: "1px solid",
                          borderColor: "divider",
                        }}
                      >
                        <Box sx={{ minWidth: 0 }}>
                          <Typography fontWeight={700}>{item.title}</Typography>
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
                            {item.subtitle}
                          </Typography>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ display: "block", mt: 0.4 }}
                          >
                            Trashed {new Date(item.deleted_at).toLocaleString()}
                          </Typography>
                        </Box>

                        <Button
                          variant="outlined"
                          startIcon={<RestoreFromTrashIcon />}
                          onClick={() => handleRestore(item)}
                          disabled={!canRestore || restoringId === item.id}
                          sx={{
                            flexShrink: 0,
                            textTransform: "none",
                            width: { xs: "100%", sm: "auto" },
                          }}
                        >
                          {restoringId === item.id ? "Restoring..." : "Restore"}
                        </Button>
                      </Box>
                    ))}
                  </Stack>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : null}
    </Box>
  )
}
