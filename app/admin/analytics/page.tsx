"use client"

import {
  BarChart as BarChartIcon,
  Category as CategoryIcon,
  Inventory as InventoryIcon,
  MonetizationOn as MonetizationOnIcon,
  Percent as PercentIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
} from "@mui/icons-material"
import {
  Alert,
  Avatar,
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
import { useRouter } from "next/navigation"
import React from "react"
import { useCallback, useEffect, useRef, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from "recharts"
import { toast } from "sonner"

import { AdminPageSkeleton } from "@/components/admin/admin-page-skeleton"
import { adminFetchJson, getErrorMessage, handleAdminRequestError } from "@/lib/admin-utils"

interface AnalyticsData {
  modelsPerBrand: Array<{ brand: string; model_count: number; avg_seats: number }>
  seatCapacityDist: Array<{ capacity: number; count: number }>
  priceBands: Array<{ band: string; count: number; avg_price: number }>
  topDesigns: Array<{
    design_name: string
    variant_count: number
    min_price: number
    max_price: number
    active_count: number
  }>
  categoryPrice: Array<{
    category: string
    count: number
    avg_price: number
    min_price: number
    max_price: number
    active_count: number
  }>
  materialSummary: {
    total: number
    active: number
    hidden: number
    avg_price: number
    min_price: number
    max_price: number
    total_catalog_value: number
  }
}

function SummaryCard({
  label,
  value,
  sub,
  accent,
  Icon,
}: {
  label: string
  value: string | number
  sub?: string
  accent: string
  Icon: React.ComponentType<{ sx?: object }>
}) {
  const theme = useTheme()
  const isDark = theme.palette.mode === "dark"
  return (
    <Card
      sx={{
        boxShadow: "none",
        height: "100%",
        bgcolor: "background.paper",
        transition: "all 0.18s",
        "&:hover": {
          transform: "translateY(-2px)",
        },
      }}
    >
      <CardContent sx={{ p: { xs: 1.5, sm: 2 }, "&:last-child": { pb: { xs: 1.5, sm: 2 } } }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}>
          <Avatar
            sx={{
              width: 34,
              height: 34,
              bgcolor: alpha(accent, isDark ? 0.2 : 0.12),
              flexShrink: 0,
            }}
          >
            <Icon sx={{ fontSize: 17, color: accent }} />
          </Avatar>
          <Box>
            <Typography
              variant="h5"
              fontWeight={800}
              lineHeight={1}
              sx={{ color: accent, fontSize: { xs: "1.35rem", sm: "1.6rem" } }}
            >
              {value}
            </Typography>
            <Typography variant="body2" fontWeight={600} sx={{ mt: 0.3, fontSize: 12 }}>
              {label}
            </Typography>
            {sub && (
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: 11 }}>
                {sub}
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}

function EmptyState({ message }: { message: string }) {
  return (
    <Box
      sx={{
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

const PAGE_COLOR = "#ec4899"

export default function AnalyticsPage() {
  const theme = useTheme()
  const isDark = theme.palette.mode === "dark"
  const router = useRouter()
  const [data, setData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const initialFetchDoneRef = useRef(false)

  const fetchAnalytics = useCallback(
    async (options?: { notify?: boolean }) => {
      setLoading(true)
      setError(null)
      try {
        const payload = await adminFetchJson<AnalyticsData>("/api/admin/analytics")
        setData(payload)
        if (options?.notify) toast.success("Analytics refreshed")
      } catch (error_) {
        if (handleAdminRequestError(error_, router)) return
        const message = getErrorMessage(error_, "Failed to load analytics")
        setError(message)
        toast.error(message)
      } finally {
        setLoading(false)
      }
    },
    [router]
  )

  useEffect(() => {
    if (initialFetchDoneRef.current) return
    initialFetchDoneRef.current = true
    fetchAnalytics()
  }, [fetchAnalytics])

  if (loading) return <AdminPageSkeleton variant="dashboard" />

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
  const palette = [
    theme.palette.primary.main,
    theme.palette.success.main,
    theme.palette.warning.main,
    theme.palette.error.main,
    theme.palette.info.main,
    theme.palette.secondary.main,
  ]

  const s = data?.materialSummary
  const summaryCards = s
    ? [
        {
          label: "Total Materials",
          value: s.total,
          sub: `${s.active} active · ${s.hidden} hidden`,
          accent: "#6366f1",
          Icon: InventoryIcon,
        },
        {
          label: "Average Price",
          value: `$${Number(s.avg_price).toFixed(2)}`,
          sub: `Range: $${s.min_price} – $${s.max_price}`,
          accent: "#10b981",
          Icon: MonetizationOnIcon,
        },
        {
          label: "Catalog Value",
          value: `$${Number(s.total_catalog_value).toLocaleString()}`,
          sub: "Sum of all material prices",
          accent: "#f59e0b",
          Icon: CategoryIcon,
        },
        {
          label: "Active Rate",
          value: s.total > 0 ? `${Math.round((s.active / s.total) * 100)}%` : "—",
          sub: "Materials visible on storefront",
          accent: PAGE_COLOR,
          Icon: PercentIcon,
        },
      ]
    : []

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
                <BarChartIcon sx={{ color: PAGE_COLOR, fontSize: 22 }} />
              </Avatar>
              <Box>
                <Typography variant="h5" fontWeight={800} sx={{ lineHeight: 1.1 }}>
                  Analytics
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                  Deep-dive into pricing, coverage, and catalog composition.
                </Typography>
              </Box>
            </Box>
            <Button
              variant="contained"
              startIcon={<RefreshIcon />}
              onClick={() => void fetchAnalytics({ notify: true })}
              sx={{ flexShrink: 0 }}
            >
              Refresh
            </Button>
          </Box>
        </CardContent>
      </Card>

      {error && (
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={() => void fetchAnalytics({ notify: true })}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Summary KPI cards */}
      {summaryCards.length > 0 && (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, minmax(0,1fr))",
              xl: "repeat(4, minmax(0,1fr))",
            },
            gap: 1.5,
          }}
        >
          {summaryCards.map((c) => (
            <SummaryCard
              key={c.label}
              label={c.label}
              value={c.value}
              sub={c.sub}
              accent={c.accent}
              Icon={c.Icon}
            />
          ))}
        </Box>
      )}

      <Grid container spacing={2} alignItems="flex-start">
        {/* Models per brand */}
        <Grid size={{ xs: 12, lg: 8 }}>
          <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
            <CardHeader
              title="Models per Brand"
              subheader="Number of vehicle models associated with each brand."
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              {!data || data.modelsPerBrand.length === 0 ? (
                <EmptyState message="Add brands and models to see this chart." />
              ) : (
                <Box sx={{ height: { xs: 260, sm: 280, lg: 300 } }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.modelsPerBrand}
                      layout="vertical"
                      margin={{ top: 4, right: 16, left: 4, bottom: 4 }}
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
                        dataKey="brand"
                        tickLine={false}
                        axisLine={false}
                        width={90}
                        tick={{ fontSize: 12 }}
                      />
                      <RechartsTooltip
                        contentStyle={tooltipStyle}
                        cursor={{ fill: alpha(theme.palette.primary.main, 0.06) }}
                        formatter={(value, name) => [
                          value,
                          name === "model_count" ? "Models" : name,
                        ]}
                      />
                      <Bar dataKey="model_count" radius={[0, 8, 8, 0]} maxBarSize={24}>
                        {data.modelsPerBrand.map((_, i) => (
                          <Cell key={i} fill={palette[i % palette.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Seat capacity distribution */}
        <Grid size={{ xs: 12, lg: 4 }}>
          <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
            <CardHeader
              title="Seat Capacity"
              subheader="Distribution of seat configurations across models."
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              {!data || data.seatCapacityDist.length === 0 ? (
                <EmptyState message="No models with seat capacity data yet." />
              ) : (
                <Box sx={{ height: 300 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.seatCapacityDist}
                        dataKey="count"
                        nameKey="capacity"
                        innerRadius={55}
                        outerRadius={90}
                        paddingAngle={3}
                        stroke={theme.palette.background.paper}
                        strokeWidth={3}
                        label={({ capacity, count }) => `${capacity}s: ${count}`}
                        labelLine={false}
                      >
                        {data.seatCapacityDist.map((_, i) => (
                          <Cell key={i} fill={palette[i % palette.length]} />
                        ))}
                      </Pie>
                      <RechartsTooltip
                        contentStyle={tooltipStyle}
                        formatter={(value, name) => [value, `${name}-seat models`]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={2} alignItems="flex-start">
        {/* Price bands */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
            <CardHeader
              title="Price Distribution"
              subheader="How materials are distributed across price ranges."
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              {!data || data.priceBands.length === 0 ? (
                <EmptyState message="No material pricing data yet." />
              ) : (
                <Box sx={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={data.priceBands}
                      margin={{ top: 4, right: 8, left: -8, bottom: 4 }}
                    >
                      <CartesianGrid
                        vertical={false}
                        stroke={chartGridColor}
                        strokeDasharray="3 3"
                      />
                      <XAxis
                        dataKey="band"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fontSize: 11 }}
                      />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
                      <RechartsTooltip
                        contentStyle={tooltipStyle}
                        cursor={{ fill: alpha(theme.palette.primary.main, 0.06) }}
                        formatter={(value, name) => [
                          value,
                          name === "count" ? "Materials" : "Avg Price",
                        ]}
                      />
                      <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={44}>
                        {data.priceBands.map((_, i) => (
                          <Cell key={i} fill={palette[i % palette.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Category price comparison */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
            <CardHeader
              title="Category Breakdown"
              subheader="Material counts and average pricing by category."
              titleTypographyProps={{ fontWeight: 700 }}
            />
            <Divider />
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              {!data || data.categoryPrice.length === 0 ? (
                <EmptyState message="No category data yet." />
              ) : (
                <Stack spacing={1.5}>
                  {data.categoryPrice.map((cat, i) => (
                    <Box
                      key={cat.category}
                      sx={{
                        p: 1.75,
                        borderRadius: 2.5,
                        bgcolor: alpha(palette[i % palette.length], 0.06),
                        border: `1px solid ${alpha(palette[i % palette.length], 0.15)}`,
                      }}
                    >
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          mb: 1,
                        }}
                      >
                        <Typography fontWeight={700} sx={{ textTransform: "capitalize" }}>
                          {cat.category}
                        </Typography>
                        <Stack direction="row" spacing={0.75}>
                          <Chip
                            label={`${cat.count} items`}
                            size="small"
                            sx={{ bgcolor: alpha(palette[i % palette.length], 0.15) }}
                          />
                          <Chip
                            label={`${cat.active_count} active`}
                            size="small"
                            color="success"
                            variant="outlined"
                          />
                        </Stack>
                      </Box>
                      <Stack direction="row" spacing={2}>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Avg price
                          </Typography>
                          <Typography variant="body2" fontWeight={700}>
                            ${Number(cat.avg_price).toFixed(2)}
                          </Typography>
                        </Box>
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            Range
                          </Typography>
                          <Typography variant="body2" fontWeight={700}>
                            ${cat.min_price} – ${cat.max_price}
                          </Typography>
                        </Box>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Top designs */}
      <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
        <CardHeader
          title="Top Design Families"
          subheader="Designs ranked by number of material variants."
          titleTypographyProps={{ fontWeight: 700 }}
          action={
            <Chip
              icon={<TrendingUpIcon />}
              label="By variant count"
              size="small"
              variant="outlined"
            />
          }
        />
        <Divider />
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          {!data || data.topDesigns.length === 0 ? (
            <EmptyState message="No design data yet." />
          ) : (
            <Box sx={{ height: { xs: 280, sm: 300, lg: 320 } }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.topDesigns}
                  margin={{ top: 4, right: 8, left: -8, bottom: 60 }}
                >
                  <CartesianGrid vertical={false} stroke={chartGridColor} strokeDasharray="3 3" />
                  <XAxis
                    dataKey="design_name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11 }}
                    angle={-35}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} />
                  <RechartsTooltip
                    contentStyle={tooltipStyle}
                    cursor={{ fill: alpha(theme.palette.primary.main, 0.06) }}
                    formatter={(value, name) => {
                      const labelMap: Record<string, string> = {
                        variant_count: "Variants",
                        active_count: "Active",
                      }
                      return [value, labelMap[String(name)] ?? String(name)]
                    }}
                  />
                  <Legend
                    wrapperStyle={{ paddingTop: 8, fontSize: 12 }}
                    formatter={(value) =>
                      value === "variant_count" ? "Total variants" : "Active variants"
                    }
                  />
                  <Bar
                    dataKey="variant_count"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                    fill={theme.palette.primary.main}
                  />
                  <Bar
                    dataKey="active_count"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={36}
                    fill={theme.palette.success.main}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          )}
        </CardContent>
      </Card>
    </Stack>
  )
}
