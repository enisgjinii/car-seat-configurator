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
  Avatar,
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
  useMediaQuery,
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

const PAGE_COLOR = "#14b8a6"

const ACTION_HEX: Record<AuditAction, string> = {
  CREATE: "#10b981",
  UPDATE: "#3b82f6",
  DELETE: "#ef4444",
  RESTORE: "#f59e0b",
}

export default function AuditLogPage() {
  const theme = useTheme()
  const isDark = theme.palette.mode === "dark"
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))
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
      {/* Hero header */}
      <Card
        sx={{
          boxShadow: "none",
          overflow: "hidden",
          position: "relative",
          bgcolor: "background.paper",
        }}
      >
        <CardContent
          sx={{
            p: { xs: 1.75, sm: 2.25 },
            "&:last-child": { pb: { xs: 1.75, sm: 2.25 } },
            position: "relative",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              flexDirection: { xs: "column", sm: "row" },
              gap: 1.5,
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Avatar
                sx={{ width: 44, height: 44, bgcolor: alpha(PAGE_COLOR, isDark ? 0.2 : 0.12) }}
              >
                <HistoryIcon sx={{ color: PAGE_COLOR, fontSize: 22 }} />
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.1 }}>
                  Audit Log
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                  Every create, update, delete, and restore action performed by admins.
                </Typography>
              </Box>
            </Box>
            <Stack direction="row" spacing={1} flexShrink={0}>
              {isOwner && (
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  startIcon={<DeleteSweepIcon />}
                  onClick={() => setClearDialogOpen(true)}
                >
                  Clear Old
                </Button>
              )}
              <Button
                variant="contained"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={() => void fetchLogs({ notify: true })}
              >
                Refresh
              </Button>
            </Stack>
          </Box>

          {/* Action legend */}
          <Stack direction="row" spacing={1} sx={{ mt: 1.75 }} flexWrap="wrap" useFlexGap>
            {(Object.entries(ACTION_HEX) as [AuditAction, string][]).map(([action, color]) => (
              <Box key={action} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: color }} />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: "0.68rem", fontWeight: 600 }}
                >
                  {action}
                </Typography>
              </Box>
            ))}
          </Stack>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
            <FilterListIcon fontSize="small" sx={{ color: PAGE_COLOR }} />
            <Typography variant="subtitle2" fontWeight={700} sx={{ color: PAGE_COLOR }}>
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
        <Card sx={{ boxShadow: "none", bgcolor: "background.paper", overflow: "hidden" }}>
          <Box
            sx={{
              px: 2,
              py: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1,
              borderBottom: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
              <HistoryIcon fontSize="small" sx={{ color: PAGE_COLOR }} />
              <Typography variant="subtitle2" fontWeight={700}>
                {data.total.toLocaleString()} total entries
              </Typography>
            </Box>
            <Chip
              size="small"
              label={`Page ${page}`}
              sx={{
                bgcolor: alpha(PAGE_COLOR, isDark ? 0.15 : 0.1),
                color: PAGE_COLOR,
                fontWeight: 700,
                border: "none",
              }}
            />
          </Box>

          {isMobile ? (
            /* Mobile card list */
            <Stack spacing={0} divider={<Divider />}>
              {data.logs.length === 0 ? (
                <Box sx={{ py: 6, textAlign: "center" }}>
                  <Typography color="text.secondary">No audit log entries found.</Typography>
                </Box>
              ) : (
                data.logs.map((log) => {
                  return (
                    <Box key={log.id} sx={{ px: 2, py: 1.5 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          mb: 0.5,
                        }}
                      >
                        <ActionChip action={log.action as AuditAction} />
                        <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
                          {new Date(log.created_at).toLocaleString()}
                        </Typography>
                      </Box>
                      <Typography variant="body2" fontWeight={700} noWrap>
                        {log.entity_name || log.entity_id || "—"}
                      </Typography>
                      <Box sx={{ display: "flex", gap: 0.75, mt: 0.5, flexWrap: "wrap" }}>
                        <EntityChip type={log.entity_type} />
                        <Chip
                          label={log.user_email}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: 10, height: 20 }}
                        />
                        <Chip
                          label={log.user_role}
                          size="small"
                          variant="outlined"
                          sx={{ textTransform: "capitalize", fontSize: 10, height: 20 }}
                        />
                      </Box>
                    </Box>
                  )
                })
              )}
            </Stack>
          ) : (
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: isDark ? alpha("#fff", 0.02) : alpha("#000", 0.02) }}>
                    {["When", "Action", "Entity", "Name", "Performed by", "Role"].map((col) => (
                      <TableCell
                        key={col}
                        sx={{
                          fontWeight: 800,
                          fontSize: 11,
                          py: 1.25,
                          color: "text.secondary",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {col}
                      </TableCell>
                    ))}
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
                    data.logs.map((log) => {
                      return (
                        <TableRow
                          key={log.id}
                          hover
                          sx={{
                            "&:last-child td": { border: 0 },
                            "&:hover": { bgcolor: "action.hover" },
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
                            <Typography
                              variant="body2"
                              fontWeight={600}
                              noWrap
                              sx={{ maxWidth: 200 }}
                            >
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
                      )
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}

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
