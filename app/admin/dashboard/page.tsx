"use client"

import {
  BarChart as BarChartIcon,
  CalendarMonth as CalendarMonthIcon,
  Category as CategoryIcon,
  CheckCircle as CheckCircleIcon,
  DirectionsCar as DirectionsCarIcon,
  Error as ErrorIcon,
  History as HistoryIcon,
  OpenInNew as OpenInNewIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Texture as TextureIcon,
  TrendingUp as TrendingUpIcon,
} from "@mui/icons-material"
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  LinearProgress,
  Stack,
  Typography,
} from "@mui/material"
import { alpha, useTheme } from "@mui/material/styles"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"

import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton"
import { canAccessSettings, hasRequiredRole, normalizeAdminRole } from "@/lib/admin-rbac"
import { adminFetchJson, getErrorMessage, handleAdminRequestError } from "@/lib/admin-utils"

interface DashboardChartPoint {
  label: string
  value: number
}

interface DashboardGrowthPoint {
  label: string
  brands: number
  models: number
  years: number
  materials: number
}

interface DashboardData {
  counts: {
    brands: number
    models: number
    years: number
    settings: number
    materials: number
  }
  materialCategories: DashboardChartPoint[]
  materialVisibility: DashboardChartPoint[]
  monthlyGrowth: DashboardGrowthPoint[]
  envStatus: {
    POSTGRES_URL: boolean
    GEMINI_API_KEY: boolean
    NEXTAUTH_SECRET: boolean
    NEXTAUTH_URL: boolean
  }
  recentBrands: Array<{ id: string; name: string; slug: string }>
  recentModels: Array<{
    id: string
    name: string
    slug: string
    brand_name?: string
    seat_capacity: number
  }>
  recentYears: Array<{ id: string; year: number }>
  recentMaterials: Array<{
    id: string
    design_name: string
    option_name: string
    category: string
    is_active: boolean
  }>
}

const quickLinks = [
  { label: "Brands", href: "/admin/brands", icon: CategoryIcon, color: "#6366f1" },
  { label: "Models", href: "/admin/models", icon: DirectionsCarIcon, color: "#10b981" },
  { label: "Materials", href: "/admin/materials", icon: TextureIcon, color: "#f59e0b" },
  { label: "Years", href: "/admin/years", icon: CalendarMonthIcon, color: "#3b82f6" },
  { label: "Settings", href: "/admin/settings", icon: SettingsIcon, color: "#8b5cf6" },
  { label: "Analytics", href: "/admin/analytics", icon: BarChartIcon, color: "#ec4899" },
  { label: "Audit Log", href: "/admin/audit-log", icon: HistoryIcon, color: "#14b8a6" },
] as const

export default function AdminDashboard() {
  const theme = useTheme()
  const router = useRouter()
  const { data: session, status } = useSession()
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const initialFetchDoneRef = useRef(false)

  const fetchDashboard = useCallback(
    async (options?: { notify?: boolean }) => {
      setLoading(true)
      setError(null)
      try {
        const payload = await adminFetchJson<DashboardData>("/api/admin/dashboard")
        setData(payload)
        if (options?.notify) toast.success("Dashboard refreshed")
      } catch (error_) {
        if (handleAdminRequestError(error_, router)) return
        const message = getErrorMessage(error_, "Failed to load dashboard")
        setError(message)
        toast.error(message)
      } finally {
        setLoading(false)
      }
    },
    [router]
  )

  useEffect(() => {
    if (status !== "authenticated" || initialFetchDoneRef.current) return
    initialFetchDoneRef.current = true
    fetchDashboard()
  }, [fetchDashboard, status])

  if (status === "loading" || loading) return <AdminPageSkeleton variant="dashboard" />
  if (status !== "authenticated") return null

  if (error || !data) {
    return (
      <Alert
        severity="error"
        action={
          <Button
            size="small"
            color="inherit"
            startIcon={<RefreshIcon />}
            onClick={() => void fetchDashboard({ notify: true })}
          >
            Retry
          </Button>
        }
      >
        {error || "Could not load dashboard data."}
      </Alert>
    )
  }

  const isDark = theme.palette.mode === "dark"
  const currentRole = normalizeAdminRole(session?.user?.role)
  const readyCount = Object.values(data.envStatus).filter(Boolean).length
  const totalMaterials = data.counts.materials
  const activeCount = data.materialVisibility.find((v) => v.label === "Active")?.value ?? 0
  const activeRate = totalMaterials > 0 ? Math.round((activeCount / totalMaterials) * 100) : 0

  const statCards = [
    {
      label: "Brands",
      value: data.counts.brands,
      icon: CategoryIcon,
      color: "#6366f1",
      href: "/admin/brands",
      sub: "Vehicle makers",
    },
    {
      label: "Models",
      value: data.counts.models,
      icon: DirectionsCarIcon,
      color: "#10b981",
      href: "/admin/models",
      sub: "Configurations",
    },
    {
      label: "Materials",
      value: data.counts.materials,
      icon: TextureIcon,
      color: "#f59e0b",
      href: "/admin/materials",
      sub: `${activeRate}% active`,
    },
    {
      label: "Years",
      value: data.counts.years,
      icon: CalendarMonthIcon,
      color: "#3b82f6",
      href: "/admin/years",
      sub: "Available years",
    },
  ]

  const chartGridColor = alpha(theme.palette.text.primary, isDark ? 0.1 : 0.06)
  const tooltipStyle = {
    background: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 10,
    boxShadow: theme.shadows[4],
    fontSize: 12,
  }

  const donutColors = ["#6366f1", "#f59e0b", "#10b981"]

  const recentItems = [
    ...data.recentBrands.map((b) => ({
      type: "Brand",
      name: b.name,
      sub: b.slug,
      color: "#6366f1",
      icon: CategoryIcon,
    })),
    ...data.recentModels.slice(0, 2).map((m) => ({
      type: "Model",
      name: `${m.brand_name ? m.brand_name + " " : ""}${m.name}`,
      sub: `${m.seat_capacity} seats`,
      color: "#10b981",
      icon: DirectionsCarIcon,
    })),
    ...data.recentMaterials.slice(0, 3).map((m) => ({
      type: "Material",
      name: m.option_name,
      sub: `${m.design_name} · ${m.category}`,
      color: "#f59e0b",
      icon: TextureIcon,
    })),
  ].slice(0, 6)

  const visibleQuickLinks = quickLinks.filter((q) => {
    if (q.href === "/admin/settings") return canAccessSettings(currentRole)
    if (q.href === "/admin/audit-log") return hasRequiredRole(currentRole, "editor")
    return true
  })

  return (
    <Stack spacing={2}>
      {/* Hero Banner */}
      <Card
        sx={{
          boxShadow: "none",
          overflow: "hidden",
          position: "relative",
          bgcolor: "background.paper",
        }}
      >
        <CardContent sx={{ p: { xs: 1.5, sm: 2, md: 3 }, position: "relative" }}>
          <Box
            sx={{
              display: "flex",
              alignItems: { xs: "flex-start", sm: "center" },
              justifyContent: "space-between",
              gap: { xs: 1.5, sm: 2 },
              flexDirection: { xs: "column", sm: "row" },
            }}
          >
            <Box>
              <Typography
                variant="h4"
                fontWeight={800}
                sx={{ lineHeight: 1.1, fontSize: { xs: "1.5rem", sm: "1.8rem", md: "2.125rem" } }}
              >
                Dashboard
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 0.5, fontSize: 14 }}>
                Welcome back,{" "}
                <Box component="span" sx={{ color: "primary.main", fontWeight: 700 }}>
                  {session?.user?.name || session?.user?.email}
                </Box>
              </Typography>
              <Stack direction="row" spacing={1} sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
                <Chip
                  size="small"
                  label={`${readyCount}/4 services`}
                  icon={
                    readyCount === 4 ? (
                      <CheckCircleIcon sx={{ fontSize: "14px !important" }} />
                    ) : (
                      <ErrorIcon sx={{ fontSize: "14px !important" }} />
                    )
                  }
                  color={readyCount === 4 ? "success" : "warning"}
                  variant="outlined"
                />
                <Chip
                  size="small"
                  label={`${activeRate}% materials active`}
                  icon={<TrendingUpIcon sx={{ fontSize: "14px !important" }} />}
                  color="primary"
                  variant="outlined"
                />
              </Stack>
            </Box>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={() => void fetchDashboard({ notify: true })}
              sx={{ flexShrink: 0 }}
            >
              Refresh
            </Button>
          </Box>

          {/* Inline KPI row */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, 1fr)", sm: "repeat(4, 1fr)" },
              gap: { xs: 0.75, sm: 1.5 },
              mt: { xs: 1.5, md: 2.5 },
            }}
          >
            {statCards.map((card) => {
              const Icon = card.icon
              return (
                <Box
                  key={card.label}
                  component={Link}
                  href={card.href}
                  sx={{
                    textDecoration: "none",
                    borderRadius: { xs: 2, sm: 2.5 },
                    p: { xs: 1.25, sm: 1.5 },
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 1.25,
                    transition: "all 0.2s cubic-bezier(0.4,0,0.2,1)",
                    bgcolor: "background.paper",
                    "&:hover": {
                      transform: "translateY(-2px)",
                      bgcolor: "action.hover",
                    },
                  }}
                >
                  <Avatar
                    sx={{
                      width: { xs: 32, sm: 36 },
                      height: { xs: 32, sm: 36 },
                      bgcolor: alpha(card.color, 0.12),
                      flexShrink: 0,
                    }}
                  >
                    <Icon sx={{ fontSize: { xs: 16, sm: 18 }, color: card.color }} />
                  </Avatar>
                  <Box>
                    <Typography
                      variant="h5"
                      fontWeight={800}
                      sx={{
                        lineHeight: 1,
                        fontSize: { xs: "1.35rem", sm: "1.6rem", md: "1.85rem" },
                        color: card.color,
                      }}
                    >
                      {card.value}
                    </Typography>
                    <Typography
                      fontWeight={600}
                      sx={{ fontSize: { xs: 11, sm: 12 }, mt: 0.3, color: "text.primary" }}
                    >
                      {card.label}
                    </Typography>
                    <Typography
                      color="text.secondary"
                      sx={{ fontSize: { xs: 10, sm: 11 }, mt: 0.15 }}
                    >
                      {card.sub}
                    </Typography>
                  </Box>
                </Box>
              )
            })}
          </Box>
        </CardContent>
      </Card>

      {/* Charts row */}
      <Grid container spacing={{ xs: 1, sm: 2 }} alignItems="stretch">
        {/* Growth area chart */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card
            sx={{
              height: "100%",
              boxShadow: "none",
              bgcolor: "background.paper",
            }}
          >
            <Box
              sx={{
                px: { xs: 1.5, sm: 2.5 },
                pt: { xs: 1.5, sm: 2 },
                pb: 0,
                display: "flex",
                alignItems: { xs: "flex-start", sm: "center" },
                justifyContent: "space-between",
                flexDirection: { xs: "column", sm: "row" },
                gap: { xs: 0.5, sm: 0 },
              }}
            >
              <Box>
                <Typography fontWeight={700} sx={{ fontSize: { xs: 13, sm: 15 } }}>
                  Catalog Growth
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: { xs: 10, sm: 12 } }}
                >
                  New records per month — last 6 months
                </Typography>
              </Box>
              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                {[
                  { label: "Brands", color: "#6366f1" },
                  { label: "Models", color: "#10b981" },
                  { label: "Materials", color: "#f59e0b" },
                ].map((l) => (
                  <Box key={l.label} sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                    <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: l.color }} />
                    <Typography variant="caption" color="text.secondary">
                      {l.label}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </Box>
            <CardContent
              sx={{ p: { xs: 0.75, sm: 1.5 }, "&:last-child": { pb: { xs: 0.75, sm: 1.5 } } }}
            >
              <Box sx={{ height: { xs: 200, sm: 240 } }}>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.monthlyGrowth}
                    margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="gBrands" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gModels" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gMaterials" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke={chartGridColor} strokeDasharray="3 3" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11 }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      tick={{ fontSize: 11 }}
                    />
                    <RechartsTooltip contentStyle={tooltipStyle} />
                    <Area
                      type="monotone"
                      dataKey="brands"
                      stroke="#6366f1"
                      strokeWidth={2}
                      fill="url(#gBrands)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="models"
                      stroke="#10b981"
                      strokeWidth={2}
                      fill="url(#gModels)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="materials"
                      stroke="#f59e0b"
                      strokeWidth={2}
                      fill="url(#gMaterials)"
                      dot={false}
                      activeDot={{ r: 4 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Donut + visibility */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Stack spacing={2} sx={{ height: "100%" }}>
            <Card sx={{ flex: 1, boxShadow: "none", bgcolor: "background.paper" }}>
              <Box sx={{ px: 2.5, pt: 2, pb: 0 }}>
                <Typography fontWeight={700} fontSize={15}>
                  Material Mix
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Categories breakdown
                </Typography>
              </Box>
              <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
                {data.materialCategories.length === 0 ? (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ py: 3, textAlign: "center" }}
                  >
                    No materials yet
                  </Typography>
                ) : (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                    <Box sx={{ width: 110, height: 110, flexShrink: 0 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={data.materialCategories}
                            dataKey="value"
                            nameKey="label"
                            innerRadius={32}
                            outerRadius={50}
                            paddingAngle={3}
                            stroke="none"
                          >
                            {data.materialCategories.map((_, i) => (
                              <Cell key={i} fill={donutColors[i % donutColors.length]} />
                            ))}
                          </Pie>
                          <RechartsTooltip contentStyle={tooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                    <Stack spacing={1} sx={{ flex: 1 }}>
                      {data.materialCategories.map((item, i) => {
                        const total = data.materialCategories.reduce((s, c) => s + c.value, 0)
                        const pct = total > 0 ? Math.round((item.value / total) * 100) : 0
                        return (
                          <Box key={item.label}>
                            <Box
                              sx={{ display: "flex", justifyContent: "space-between", mb: 0.25 }}
                            >
                              <Typography variant="caption" fontWeight={600}>
                                {item.label}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {item.value} ({pct}%)
                              </Typography>
                            </Box>
                            <LinearProgress
                              variant="determinate"
                              value={pct}
                              sx={{
                                height: 5,
                                borderRadius: 99,
                                bgcolor: alpha(donutColors[i % donutColors.length], 0.15),
                                "& .MuiLinearProgress-bar": {
                                  bgcolor: donutColors[i % donutColors.length],
                                  borderRadius: 99,
                                },
                              }}
                            />
                          </Box>
                        )
                      })}
                    </Stack>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Active rate card */}
            <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
              <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    mb: 1.5,
                  }}
                >
                  <Box>
                    <Typography fontWeight={700} fontSize={15}>
                      Visibility
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Active vs hidden materials
                    </Typography>
                  </Box>
                  <Typography variant="h5" fontWeight={800} sx={{ color: "#10b981" }}>
                    {activeRate}%
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={activeRate}
                  sx={{
                    height: 8,
                    borderRadius: 99,
                    bgcolor: alpha("#10b981", 0.12),
                    "& .MuiLinearProgress-bar": { bgcolor: "#10b981", borderRadius: 99 },
                  }}
                />
                <Box sx={{ display: "flex", justifyContent: "space-between", mt: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Active: {activeCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Hidden: {totalMaterials - activeCount}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      {/* Bottom row: recent activity + quick links + system health */}
      <Grid container spacing={{ xs: 1, sm: 2 }} alignItems="stretch">
        {/* Recent activity */}
        <Grid size={{ xs: 12, md: 5 }}>
          <Card sx={{ height: "100%", boxShadow: "none", bgcolor: "background.paper" }}>
            <Box
              sx={{
                px: { xs: 1.5, sm: 2.5 },
                pt: { xs: 1.5, sm: 2 },
                pb: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography fontWeight={700} sx={{ fontSize: { xs: 13, sm: 15 } }}>
                  Recent Catalog Updates
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: { xs: 10, sm: 12 } }}
                >
                  Latest additions
                </Typography>
              </Box>
              <Button
                component={Link}
                href="/admin/audit-log"
                size="small"
                endIcon={<OpenInNewIcon sx={{ fontSize: 13 }} />}
                sx={{ fontSize: 12 }}
              >
                Full log
              </Button>
            </Box>
            <Divider />
            <Box sx={{ px: 2, py: 1 }}>
              {recentItems.length === 0 ? (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ py: 3, textAlign: "center" }}
                >
                  No recent items
                </Typography>
              ) : (
                <Stack spacing={0.25}>
                  {recentItems.map((item, i) => {
                    const Icon = item.icon
                    return (
                      <Box
                        key={i}
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1.5,
                          py: 0.85,
                          px: 1,
                          borderRadius: 2,
                          "&:hover": { bgcolor: "action.hover" },
                        }}
                      >
                        <Avatar sx={{ width: 30, height: 30, bgcolor: alpha(item.color, 0.12) }}>
                          <Icon sx={{ fontSize: 15, color: item.color }} />
                        </Avatar>
                        <Box sx={{ minWidth: 0, flex: 1 }}>
                          <Typography variant="body2" fontWeight={600} noWrap>
                            {item.name}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap>
                            {item.sub}
                          </Typography>
                        </Box>
                        <Chip
                          label={item.type}
                          size="small"
                          sx={{
                            bgcolor: alpha(item.color, 0.1),
                            color: item.color,
                            fontSize: 10,
                            height: 18,
                            fontWeight: 700,
                          }}
                        />
                      </Box>
                    )
                  })}
                </Stack>
              )}
            </Box>
          </Card>
        </Grid>

        {/* Quick links */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card sx={{ height: "100%", boxShadow: "none", bgcolor: "background.paper" }}>
            <Box sx={{ px: { xs: 1.5, sm: 2.5 }, pt: { xs: 1.5, sm: 2 }, pb: 1 }}>
              <Typography fontWeight={700} sx={{ fontSize: { xs: 13, sm: 15 } }}>
                Quick Access
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontSize: { xs: 10, sm: 12 } }}
              >
                Jump to any admin section
              </Typography>
            </Box>
            <Divider />
            <CardContent sx={{ p: { xs: 1, sm: 1.5 }, "&:last-child": { pb: { xs: 1, sm: 1.5 } } }}>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr" },
                  gap: { xs: 0.75, sm: 1 },
                }}
              >
                {visibleQuickLinks.map((q) => {
                  const Icon = q.icon
                  return (
                    <Box
                      key={q.label}
                      component={Link}
                      href={q.href}
                      sx={{
                        textDecoration: "none",
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        p: 1.25,
                        borderRadius: 2,
                        border: "1px solid",
                        borderColor: "divider",
                        bgcolor: isDark ? alpha(q.color, 0.05) : "transparent",
                        transition: "all 0.15s",
                        "&:hover": {
                          borderColor: q.color,
                          bgcolor: alpha(q.color, isDark ? 0.12 : 0.07),
                          transform: "translateY(-1px)",
                          boxShadow: `0 4px 12px ${alpha(q.color, 0.18)}`,
                        },
                      }}
                    >
                      <Avatar sx={{ width: 28, height: 28, bgcolor: alpha(q.color, 0.12) }}>
                        <Icon sx={{ fontSize: 14, color: q.color }} />
                      </Avatar>
                      <Typography variant="body2" fontWeight={600} color="text.primary">
                        {q.label}
                      </Typography>
                    </Box>
                  )
                })}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* System health */}
        <Grid size={{ xs: 12, md: 3 }}>
          <Card sx={{ height: "100%", boxShadow: "none", bgcolor: "background.paper" }}>
            <Box sx={{ px: { xs: 1.5, sm: 2.5 }, pt: { xs: 1.5, sm: 2 }, pb: 1 }}>
              <Typography fontWeight={700} sx={{ fontSize: { xs: 13, sm: 15 } }}>
                System Health
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontSize: { xs: 10, sm: 12 } }}
              >
                Environment status
              </Typography>
            </Box>
            <Divider />
            <CardContent sx={{ p: 1.5, "&:last-child": { pb: 1.5 } }}>
              <Stack spacing={1}>
                {[
                  { label: "PostgreSQL", ok: data.envStatus.POSTGRES_URL },
                  { label: "NextAuth Secret", ok: data.envStatus.NEXTAUTH_SECRET },
                  { label: "NextAuth URL", ok: data.envStatus.NEXTAUTH_URL },
                  { label: "Gemini AI", ok: data.envStatus.GEMINI_API_KEY },
                ].map((s) => (
                  <Box
                    key={s.label}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      p: 1,
                      borderRadius: 1.5,
                      bgcolor: s.ok ? alpha("#10b981", 0.06) : alpha("#ef4444", 0.06),
                      border: `1px solid ${s.ok ? alpha("#10b981", 0.15) : alpha("#ef4444", 0.15)}`,
                    }}
                  >
                    <Typography variant="caption" fontWeight={600}>
                      {s.label}
                    </Typography>
                    <Chip
                      size="small"
                      label={s.ok ? "OK" : "Missing"}
                      sx={{
                        height: 18,
                        fontSize: 10,
                        fontWeight: 700,
                        bgcolor: s.ok ? alpha("#10b981", 0.15) : alpha("#ef4444", 0.15),
                        color: s.ok ? "#10b981" : "#ef4444",
                      }}
                    />
                  </Box>
                ))}
              </Stack>

              <Box
                sx={{
                  mt: 1.5,
                  p: 1.25,
                  borderRadius: 2,
                  bgcolor: alpha(readyCount === 4 ? "#10b981" : "#f59e0b", 0.08),
                  border: `1px solid ${alpha(readyCount === 4 ? "#10b981" : "#f59e0b", 0.2)}`,
                  textAlign: "center",
                }}
              >
                <Typography
                  variant="h6"
                  fontWeight={800}
                  sx={{ color: readyCount === 4 ? "#10b981" : "#f59e0b" }}
                >
                  {readyCount}/4
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Services ready
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Stack>
  )
}
