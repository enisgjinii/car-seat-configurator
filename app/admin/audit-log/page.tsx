"use client"

import {
  ClearAll as ClearAllIcon,
  DeleteSweep as DeleteSweepIcon,
  FilterList as FilterListIcon,
  History as HistoryIcon,
  Refresh as RefreshIcon,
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
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material"
import { alpha, useTheme } from "@mui/material/styles"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useCallback, useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton"
import { canManageUsers, normalizeAdminRole } from "@/lib/admin-rbac"
import { adminFetchJson, getErrorMessage, handleAdminRequestError } from "@/lib/admin-utils"

type AuditAction = "CREATE" | "UPDATE" | "DELETE" | "RESTORE"

interface AuditLogRow {
  id: string
  user_email: string
  user_role: string
  action: AuditAction
  entity_type: string
  entity_id: string | null
  entity_name: string | null
  details: Record<string, unknown> | null
  created_at: string
}

interface AuditLogResponse {
  logs: AuditLogRow[]
  total: number
  limit: number
  offset: number
}

const ACTION_COLORS: Record<AuditAction, "success" | "info" | "error" | "warning"> = {
  CREATE: "success",
  UPDATE: "info",
  DELETE: "error",
  RESTORE: "warning",
}

const ENTITY_TYPES = ["brand", "model", "year", "material", "user", "setting"]
const ACTIONS = ["CREATE", "UPDATE", "DELETE", "RESTORE"]
const PAGE_SIZE = 25

function ActionChip({ action }: { action: AuditAction }) {
  return (
    <Chip
      label={action}
      color={ACTION_COLORS[action] ?? "default"}
      size="small"
      variant="filled"
      sx={{ fontWeight: 700, minWidth: 72 }}
    />
  )
}

function EntityChip({ type }: { type: string }) {
  return (
    <Chip
      label={type}
      size="small"
      variant="outlined"
      sx={{ textTransform: "capitalize", fontWeight: 600 }}
    />
  )
}

export default function AuditLogPage() {
  const theme = useTheme()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [data, setData] = useState<AuditLogResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [filterAction, setFilterAction] = useState("")
  const [filterEntity, setFilterEntity] = useState("")
  const [filterEmail, setFilterEmail] = useState("")
  const [clearDialogOpen, setClearDialogOpen] = useState(false)
  const [clearing, setClearing] = useState(false)
  const initialFetchDoneRef = useRef(false)

  const currentRole = normalizeAdminRole(session?.user?.role)
  const isOwner = canManageUsers(currentRole)

  const fetchLogs = useCallback(
    async (options?: { notify?: boolean; resetPage?: boolean }) => {
      setLoading(true)
      setError(null)

      const currentPage = options?.resetPage ? 1 : page
      if (options?.resetPage) setPage(1)

      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String((currentPage - 1) * PAGE_SIZE),
        ...(filterAction && { action: filterAction }),
        ...(filterEntity && { entityType: filterEntity }),
        ...(filterEmail && { userEmail: filterEmail }),
      })

      try {
        const payload = await adminFetchJson<AuditLogResponse>(
          `/api/admin/audit-log?${params.toString()}`
        )
        setData(payload)
        if (options?.notify) toast.success("Audit log refreshed")
      } catch (error_) {
        if (handleAdminRequestError(error_, router)) return
        const message = getErrorMessage(error_, "Failed to load audit log")
        setError(message)
        toast.error(message)
      } finally {
        setLoading(false)
      }
    },
    [page, filterAction, filterEntity, filterEmail, router]
  )

  useEffect(() => {
    if (status !== "authenticated" || initialFetchDoneRef.current) return
    initialFetchDoneRef.current = true
    fetchLogs()
  }, [fetchLogs, status])

  useEffect(() => {
    if (!initialFetchDoneRef.current) return
    fetchLogs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page])

  const handleClearOldLogs = async () => {
    setClearing(true)
    try {
      const response = await fetch("/api/admin/audit-log?olderThanDays=90", { method: "DELETE" })
      const json = (await response.json()) as { deleted?: number; error?: string }
      if (!response.ok) throw new Error(json.error || "Failed to clear logs")
      toast.success(`Cleared ${json.deleted ?? 0} old log entries`)
      setClearDialogOpen(false)
      await fetchLogs({ notify: false })
    } catch (error_) {
      toast.error(getErrorMessage(error_, "Failed to clear logs"))
    } finally {
      setClearing(false)
    }
  }

  if (status === "loading" || loading) {
    return <AdminPageSkeleton variant="table" />
  }

  if (status !== "authenticated") return null

  const totalPages = data ? Math.ceil(data.total / PAGE_SIZE) : 1

  return (
    <Stack spacing={2.5}>
      <Box
        sx={{
          display: "flex",
          alignItems: { xs: "flex-start", md: "center" },
          justifyContent: "space-between",
          gap: 2,
          flexDirection: { xs: "column", md: "row" },
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={800}>
            Audit Log
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Every create, update, delete, and restore action performed by admins.
          </Typography>
        </Box>
        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          {isOwner && (
            <Button
              variant="outlined"
              color="error"
              startIcon={<DeleteSweepIcon />}
              onClick={() => setClearDialogOpen(true)}
            >
              Clear Old
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => void fetchLogs({ notify: true })}
          >
            Refresh
          </Button>
        </Stack>
      </Box>

      {/* Filters */}
      <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <FilterListIcon fontSize="small" color="action" />
            <Typography variant="subtitle2" fontWeight={700}>
              Filters
            </Typography>
          </Stack>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} flexWrap="wrap" useFlexGap>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Action</InputLabel>
              <Select
                value={filterAction}
                label="Action"
                onChange={(e) => setFilterAction(e.target.value)}
              >
                <MenuItem value="">All actions</MenuItem>
                {ACTIONS.map((a) => (
                  <MenuItem key={a} value={a}>
                    {a}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Entity type</InputLabel>
              <Select
                value={filterEntity}
                label="Entity type"
                onChange={(e) => setFilterEntity(e.target.value)}
              >
                <MenuItem value="">All types</MenuItem>
                {ENTITY_TYPES.map((t) => (
                  <MenuItem key={t} value={t} sx={{ textTransform: "capitalize" }}>
                    {t}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              size="small"
              label="User email"
              value={filterEmail}
              onChange={(e) => setFilterEmail(e.target.value)}
              sx={{ minWidth: 200 }}
              placeholder="Search email…"
            />
            <Button
              variant="contained"
              onClick={() => void fetchLogs({ resetPage: true })}
              sx={{ alignSelf: "flex-start" }}
            >
              Apply
            </Button>
            {(filterAction || filterEntity || filterEmail) && (
              <Button
                startIcon={<ClearAllIcon />}
                onClick={() => {
                  setFilterAction("")
                  setFilterEntity("")
                  setFilterEmail("")
                  void fetchLogs({ resetPage: true })
                }}
                sx={{ alignSelf: "flex-start" }}
              >
                Clear
              </Button>
            )}
          </Stack>
        </CardContent>
      </Card>

      {error && <Alert severity="error">{error}</Alert>}

      {data && (
        <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
          <Box sx={{ px: 2, py: 1.5, display: "flex", alignItems: "center", gap: 1 }}>
            <HistoryIcon fontSize="small" color="action" />
            <Typography variant="subtitle2" fontWeight={700}>
              {data.total.toLocaleString()} total entries
            </Typography>
          </Box>
          <Divider />
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow
                  sx={{
                    bgcolor: alpha(
                      theme.palette.text.primary,
                      theme.palette.mode === "dark" ? 0.04 : 0.03
                    ),
                  }}
                >
                  <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>When</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Action</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Entity</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Name</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Performed by</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>Role</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.logs.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                      <Typography color="text.secondary">No audit log entries found.</Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  data.logs.map((log) => (
                    <TableRow
                      key={log.id}
                      hover
                      sx={{
                        "&:last-child td": { border: 0 },
                        bgcolor:
                          log.action === "DELETE"
                            ? alpha(theme.palette.error.main, 0.03)
                            : undefined,
                        outline:
                          log.action === "CREATE"
                            ? `1px solid ${alpha(theme.palette.success.main, 0.1)}`
                            : undefined,
                      }}
                    >
                      <TableCell
                        sx={{ whiteSpace: "nowrap", color: "text.secondary", fontSize: 12 }}
                      >
                        {new Date(log.created_at).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <ActionChip action={log.action as AuditAction} />
                      </TableCell>
                      <TableCell>
                        <EntityChip type={log.entity_type} />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={600} noWrap sx={{ maxWidth: 200 }}>
                          {log.entity_name || log.entity_id || "—"}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 220 }}>
                          {log.user_email}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={log.user_role}
                          size="small"
                          variant="outlined"
                          sx={{ textTransform: "capitalize", fontSize: 11 }}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          {totalPages > 1 && (
            <>
              <Divider />
              <Box sx={{ display: "flex", justifyContent: "center", py: 2 }}>
                <Pagination
                  count={totalPages}
                  page={page}
                  onChange={(_, value) => setPage(value)}
                  color="primary"
                  shape="rounded"
                />
              </Box>
            </>
          )}
        </Card>
      )}

      {/* Clear confirmation dialog */}
      <Dialog
        open={clearDialogOpen}
        onClose={() => setClearDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={700}>Clear old audit logs?</DialogTitle>
        <DialogContent>
          <Typography>
            This will permanently delete all audit log entries older than 90 days. This action
            cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setClearDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            color="error"
            onClick={() => void handleClearOldLogs()}
            disabled={clearing}
          >
            {clearing ? "Clearing…" : "Clear Logs"}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  )
}
