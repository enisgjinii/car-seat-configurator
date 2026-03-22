"use client"

import {
  Api as ApiIcon,
  AutoAwesome as AutoAwesomeIcon,
  CalendarMonth as CalendarMonthIcon,
  Category as CategoryIcon,
  DirectionsCar as DirectionsCarIcon,
  Refresh as RefreshIcon,
  Settings as SettingsIcon,
  Texture as TextureIcon,
} from "@mui/icons-material"
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  Grid,
  Stack,
  Typography,
} from "@mui/material"
import { alpha, useTheme } from "@mui/material/styles"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"

import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton"
import {
  canAccessSettings,
  canManageUsers,
  hasRequiredRole,
  normalizeAdminRole,
} from "@/lib/admin-rbac"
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

const quickActions = [
  {
    title: "REST API",
    description: "Browse live endpoint docs",
    href: "/admin/rest-api",
    icon: <ApiIcon color="info" />,
  },
  {
    title: "Brands",
    description: "Edit names and logos",
    href: "/admin/brands",
    icon: <CategoryIcon color="primary" />,
  },
  {
    title: "Models",
    description: "Manage seat capacity",
    href: "/admin/models",
    icon: <DirectionsCarIcon color="success" />,
  },
  {
    title: "Years",
    description: "Update available years",
    href: "/admin/years",
    icon: <CalendarMonthIcon color="warning" />,
  },
  {
    title: "Materials",
    description: "Control textures and thread",
    href: "/admin/materials",
    icon: <TextureIcon color="secondary" />,
  },
  {
    title: "Settings",
    description: "Review app configuration",
    href: "/admin/settings",
    icon: <SettingsIcon color="action" />,
  },
  {
    title: "Users",
    description: "Manage access and roles",
    href: "/admin/users",
    icon: <AutoAwesomeIcon color="info" />,
  },
] as const

function StatusChip({ label, ok }: { label: string; ok: boolean }) {
  return (
    <Chip
      label={`${label}: ${ok ? "Ready" : "Missing"}`}
      color={ok ? "success" : "error"}
      variant={ok ? "filled" : "outlined"}
      size="small"
      sx={{ justifyContent: "flex-start" }}
    />
  )
}

function CompactStatCard({
  label,
  value,
  detail,
  accent,
}: {
  label: string
  value: number
  detail: string
  accent: string
}) {
  return (
    <Card
      sx={{
        height: "100%",
        border: "1px solid",
        borderColor: "divider",
        boxShadow: "none",
      }}
    >
      <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
        <Stack spacing={0.75}>
          <Box
            sx={{
              width: 40,
              height: 6,
              borderRadius: 999,
              bgcolor: accent,
            }}
          />
          <Typography variant="body2" color="text.secondary">
            {label}
          </Typography>
          <Typography variant="h4" fontWeight={800} lineHeight={1}>
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {detail}
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  )
}

function EmptyChartState({ message }: { message: string }) {
  return (
    <Box
      sx={{
        height: "100%",
        minHeight: 180,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        px: 3,
        textAlign: "center",
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {message}
      </Typography>
    </Box>
  )
}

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
        if (options?.notify) {
          toast.success("Dashboard refreshed")
        }
      } catch (error) {
        if (handleAdminRequestError(error, router)) {
          return
        }
        const message = getErrorMessage(error, "Failed to load dashboard")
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

  if (status === "loading" || loading) {
    return <AdminPageSkeleton variant="dashboard" />
  }

  if (status !== "authenticated") {
    return null
  }

  if (error || !data) {
    return (
      <Stack spacing={2}>
        <Typography variant="h4" fontWeight={700}>
          Dashboard
        </Typography>
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => void fetchDashboard({ notify: true })}
              startIcon={<RefreshIcon />}
            >
              Retry
            </Button>
          }
        >
          {error || "Could not load dashboard data."}
        </Alert>
      </Stack>
    )
  }

  const chartGridColor = alpha(
    theme.palette.text.primary,
    theme.palette.mode === "dark" ? 0.14 : 0.08
  )
  const tooltipStyle = {
    background: theme.palette.background.paper,
    border: `1px solid ${theme.palette.divider}`,
    borderRadius: 12,
    boxShadow: theme.shadows[3],
  }
  const statCards = [
    {
      label: "Brands",
      value: data.counts.brands,
      detail: "Customer-facing vehicle makers",
      accent: theme.palette.primary.main,
    },
    {
      label: "Models",
      value: data.counts.models,
      detail: "Vehicle packages ready to configure",
      accent: theme.palette.success.main,
    },
    {
      label: "Years",
      value: data.counts.years,
      detail: "Shared year options across the catalog",
      accent: theme.palette.warning.main,
    },
    {
      label: "Materials",
      value: data.counts.materials,
      detail: "Seat and thread choices managed here",
      accent: theme.palette.secondary.main,
    },
    {
      label: "Settings",
      value: data.counts.settings,
      detail: "Database-backed app configuration",
      accent: theme.palette.info.main,
    },
  ]
  const catalogChartData = statCards.map((item) => ({
    name: item.label,
    value: item.value,
    fill: item.accent,
  }))
  const materialSplitTotal = data.materialCategories.reduce((sum, item) => sum + item.value, 0)
  const readyServices = Object.values(data.envStatus).filter(Boolean).length
  const materialColors = [
    theme.palette.primary.main,
    theme.palette.warning.main,
    theme.palette.info.main,
  ]
  const visibilityColors: Record<string, string> = {
    Active: theme.palette.success.main,
    Hidden: theme.palette.grey[500],
  }
  const currentRole = normalizeAdminRole(session?.user?.role)
  const visibleQuickActions = quickActions.filter((action) => {
    if (action.href === "/admin/settings") {
      return canAccessSettings(currentRole)
    }

    if (action.href === "/admin/users") {
      return canManageUsers(currentRole)
    }

    return hasRequiredRole(currentRole, "viewer")
  })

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
            Dashboard
          </Typography>
          <Typography color="text.secondary" sx={{ mt: 0.5 }}>
            Compact overview of catalog health, growth, and the latest admin updates.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
          <Chip
            icon={<AutoAwesomeIcon />}
            label={`${readyServices}/4 services ready`}
            color={readyServices === 4 ? "success" : "warning"}
            variant={readyServices === 4 ? "filled" : "outlined"}
          />
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => void fetchDashboard({ notify: true })}
          >
            Refresh
          </Button>
        </Stack>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            sm: "repeat(2, minmax(0, 1fr))",
            xl: "repeat(5, minmax(0, 1fr))",
          },
          gap: 1.5,
        }}
      >
        {statCards.map((item) => (
          <CompactStatCard
            key={item.label}
            label={item.label}
            value={item.value}
            detail={item.detail}
            accent={item.accent}
          />
        ))}
      </Box>

      <Grid container spacing={2} alignItems="flex-start">
        <Grid size={{ xs: 12, lg: 7 }}>
          <Card>
            <CardHeader
              title="Catalog Snapshot"
              subheader="Current totals across the main admin data groups."
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Box sx={{ height: { xs: 240, sm: 260, lg: 280 } }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={catalogChartData} barSize={38}>
                    <CartesianGrid vertical={false} stroke={chartGridColor} strokeDasharray="3 3" />
                    <XAxis dataKey="name" tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
                    <RechartsTooltip
                      cursor={{ fill: alpha(theme.palette.primary.main, 0.06) }}
                      contentStyle={tooltipStyle}
                    />
                    <Bar dataKey="value" radius={[10, 10, 0, 0]}>
                      {catalogChartData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 5 }}>
          <Stack spacing={2}>
            <Card>
              <CardHeader
                title="Material Mix"
                subheader="Seat materials compared with thread options."
                titleTypographyProps={{ fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                {materialSplitTotal === 0 ? (
                  <EmptyChartState message="Add some materials to see the mix chart." />
                ) : (
                  <Stack
                    direction={{ xs: "column", sm: "row", lg: "column", xl: "row" }}
                    spacing={1.5}
                    alignItems="center"
                  >
                    <Box sx={{ width: "100%", maxWidth: 240, height: 190 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={data.materialCategories}
                            dataKey="value"
                            nameKey="label"
                            innerRadius={52}
                            outerRadius={76}
                            paddingAngle={3}
                            stroke={theme.palette.background.paper}
                            strokeWidth={3}
                          >
                            {data.materialCategories.map((entry, index) => (
                              <Cell
                                key={entry.label}
                                fill={materialColors[index % materialColors.length]}
                              />
                            ))}
                          </Pie>
                          <RechartsTooltip contentStyle={tooltipStyle} />
                        </PieChart>
                      </ResponsiveContainer>
                    </Box>
                    <Stack spacing={1.25} sx={{ width: "100%" }}>
                      {data.materialCategories.map((item, index) => (
                        <Box
                          key={item.label}
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 1.5,
                            p: 1.25,
                            borderRadius: 2,
                            bgcolor: alpha(materialColors[index % materialColors.length], 0.08),
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Box
                              sx={{
                                width: 10,
                                height: 10,
                                borderRadius: "50%",
                                bgcolor: materialColors[index % materialColors.length],
                              }}
                            />
                            <Typography fontWeight={600}>{item.label}</Typography>
                          </Box>
                          <Typography color="text.secondary">{item.value}</Typography>
                        </Box>
                      ))}
                    </Stack>
                  </Stack>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader
                title="Material Visibility"
                subheader="How many materials are currently active on the storefront."
                titleTypographyProps={{ fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                {data.materialVisibility.length === 0 ? (
                  <EmptyChartState message="Visibility data will appear once materials are created." />
                ) : (
                  <Box sx={{ height: 170 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={data.materialVisibility}
                        layout="vertical"
                        margin={{ top: 4, right: 8, left: 8, bottom: 4 }}
                      >
                        <CartesianGrid
                          horizontal={false}
                          stroke={chartGridColor}
                          strokeDasharray="3 3"
                        />
                        <XAxis
                          type="number"
                          allowDecimals={false}
                          tickLine={false}
                          axisLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="label"
                          tickLine={false}
                          axisLine={false}
                          width={54}
                        />
                        <RechartsTooltip
                          contentStyle={tooltipStyle}
                          cursor={{ fill: alpha(theme.palette.primary.main, 0.06) }}
                        />
                        <Bar dataKey="value" radius={[0, 10, 10, 0]}>
                          {data.materialVisibility.map((entry) => (
                            <Cell
                              key={entry.label}
                              fill={visibilityColors[entry.label] || theme.palette.primary.main}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>

      <Grid container spacing={2} alignItems="flex-start">
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card>
            <CardHeader
              title="6-Month Growth"
              subheader="New records created per month across the catalog."
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Box sx={{ height: { xs: 240, sm: 260, lg: 280 } }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.monthlyGrowth}>
                    <CartesianGrid stroke={chartGridColor} strokeDasharray="3 3" />
                    <XAxis dataKey="label" tickLine={false} axisLine={false} />
                    <YAxis
                      yAxisId="left"
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={28}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      allowDecimals={false}
                      tickLine={false}
                      axisLine={false}
                      width={28}
                    />
                    <RechartsTooltip contentStyle={tooltipStyle} />
                    <Line
                      type="linear"
                      dataKey="brands"
                      yAxisId="left"
                      stroke={theme.palette.primary.main}
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                      activeDot={{ r: 5 }}
                    />
                    <Line
                      type="linear"
                      dataKey="models"
                      yAxisId="left"
                      stroke={theme.palette.success.main}
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="linear"
                      dataKey="years"
                      yAxisId="left"
                      stroke={theme.palette.warning.main}
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                    <Line
                      type="linear"
                      dataKey="materials"
                      yAxisId="right"
                      stroke={theme.palette.secondary.main}
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1.5 }}>
                <Chip
                  size="small"
                  label="Brands"
                  sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1) }}
                />
                <Chip
                  size="small"
                  label="Models"
                  sx={{ bgcolor: alpha(theme.palette.success.main, 0.1) }}
                />
                <Chip
                  size="small"
                  label="Years"
                  sx={{ bgcolor: alpha(theme.palette.warning.main, 0.14) }}
                />
                <Chip
                  size="small"
                  label="Materials"
                  sx={{ bgcolor: alpha(theme.palette.secondary.main, 0.12) }}
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid size={{ xs: 12, lg: 4 }}>
          <Card>
            <CardHeader
              title="Operations"
              subheader="Quick links and environment health in one compact place."
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack spacing={2}>
                <Box>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                    System Health
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <StatusChip label="Postgres" ok={data.envStatus.POSTGRES_URL} />
                    <StatusChip label="Gemini" ok={data.envStatus.GEMINI_API_KEY} />
                    <StatusChip label="NextAuth Secret" ok={data.envStatus.NEXTAUTH_SECRET} />
                    <StatusChip label="NextAuth URL" ok={data.envStatus.NEXTAUTH_URL} />
                  </Stack>
                </Box>

                <Divider />

                <Box>
                  <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                    Quick Actions
                  </Typography>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", lg: "1fr" },
                      gap: 1,
                    }}
                  >
                    {visibleQuickActions.map((action) => (
                      <Button
                        key={action.title}
                        component={Link}
                        href={action.href}
                        color="inherit"
                        sx={{
                          justifyContent: "flex-start",
                          alignItems: "flex-start",
                          p: 1.25,
                          borderRadius: 2.5,
                          minHeight: 72,
                          bgcolor: alpha(theme.palette.common.black, 0.02),
                          border: "none",
                          boxShadow: "none",
                          "&:hover": {
                            bgcolor: alpha(theme.palette.primary.main, 0.06),
                          },
                        }}
                      >
                        <Stack direction="row" spacing={1.25} alignItems="flex-start">
                          {action.icon}
                          <Box sx={{ textAlign: "left" }}>
                            <Typography variant="body2" fontWeight={700}>
                              {action.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {action.description}
                            </Typography>
                          </Box>
                        </Stack>
                      </Button>
                    ))}
                  </Box>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Card>
        <CardHeader
          title="Latest Updates"
          subheader="Recently added records across the catalog."
          titleTypographyProps={{ fontWeight: 700 }}
        />
        <Divider />
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
              <Stack spacing={1.1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Brands
                </Typography>
                {data.recentBrands.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No brands added yet.
                  </Typography>
                ) : (
                  data.recentBrands.map((brand) => (
                    <Box
                      key={brand.id}
                      sx={{
                        p: 1.25,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.primary.main, 0.05),
                      }}
                    >
                      <Typography fontWeight={600}>{brand.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {brand.slug}
                      </Typography>
                    </Box>
                  ))
                )}
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
              <Stack spacing={1.1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Models
                </Typography>
                {data.recentModels.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No models added yet.
                  </Typography>
                ) : (
                  data.recentModels.map((model) => (
                    <Box
                      key={model.id}
                      sx={{
                        p: 1.25,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.success.main, 0.06),
                      }}
                    >
                      <Typography fontWeight={600}>
                        {model.brand_name ? `${model.brand_name} ` : ""}
                        {model.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {model.slug} • {model.seat_capacity} seats
                      </Typography>
                    </Box>
                  ))
                )}
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
              <Stack spacing={1.1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Years
                </Typography>
                {data.recentYears.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No years added yet.
                  </Typography>
                ) : (
                  data.recentYears.map((year) => (
                    <Box
                      key={year.id}
                      sx={{
                        p: 1.25,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.warning.main, 0.1),
                      }}
                    >
                      <Typography fontWeight={600}>{year.year}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        Available on storefront
                      </Typography>
                    </Box>
                  ))
                )}
              </Stack>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, xl: 3 }}>
              <Stack spacing={1.1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Materials
                </Typography>
                {data.recentMaterials.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No materials added yet.
                  </Typography>
                ) : (
                  data.recentMaterials.map((material) => (
                    <Box
                      key={material.id}
                      sx={{
                        p: 1.25,
                        borderRadius: 2,
                        bgcolor: alpha(theme.palette.secondary.main, 0.06),
                      }}
                    >
                      <Typography fontWeight={600}>{material.option_name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {material.design_name} • {material.category} •{" "}
                        {material.is_active ? "Active" : "Hidden"}
                      </Typography>
                    </Box>
                  ))
                )}
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Stack>
  )
}
