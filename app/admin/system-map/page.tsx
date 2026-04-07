"use client"

import {
  AccountTree as AccountTreeIcon,
  Api as ApiIcon,
  Hub as HubIcon,
  Inventory2 as Inventory2Icon,
  LightbulbOutlined as LightbulbIcon,
  OpenInFull as OpenInFullIcon,
  Pages as PagesIcon,
  Settings as SystemIcon,
  ZoomOutMap as ZoomOutMapIcon,
} from "@mui/icons-material"
import {
  Avatar,
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Drawer,
  IconButton,
  Skeleton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import { alpha } from "@mui/material/styles"
import { useEffect, useId, useState } from "react"

type SystemTabId = "overview" | "client" | "admin" | "api"
type SystemViewMode = "diagrams" | "inventory"

type SystemRow = {
  id: string
  title: string
  route: string
  audience: string
  type: "Page" | "API" | "System"
  summary: string
  dependencies: string[]
  notes: string
}

type SystemMapSection = {
  id: SystemTabId
  label: string
  title: string
  description: string
  mermaid: string
  highlights: string[]
  rows: SystemRow[]
}

const TYPE_CONFIG: Record<
  SystemRow["type"],
  { color: string; Icon: React.ComponentType<{ sx?: object }> }
> = {
  Page: { color: "#6366f1", Icon: PagesIcon },
  API: { color: "#10b981", Icon: ApiIcon },
  System: { color: "#f59e0b", Icon: SystemIcon },
}

const SECTION_COLORS: Record<SystemTabId, string> = {
  overview: "#e0611a",
  client: "#6366f1",
  admin: "#10b981",
  api: "#3b82f6",
}

const SYSTEM_SECTIONS: SystemMapSection[] = [
  {
    id: "overview",
    label: "Overview",
    title: "Full Product Architecture",
    description:
      "A handoff-friendly view of how the storefront configurator, admin panel, API routes, auth, and database fit together.",
    mermaid: `
flowchart LR
  shopper["Client / Shopper"] --> configurator["Configurator UI"]
  owner["Admin / Team"] --> admin["Admin Panel"]
  configurator --> publicApi["Public APIs"]
  admin --> adminApi["Admin APIs"]
  publicApi --> auth["NextAuth / Session"]
  adminApi --> auth
  publicApi --> db["Postgres Database"]
  adminApi --> db
  configurator --> assets["Image / Texture Pipeline"]
  admin --> docs["REST API + System Map"]
  docs --> adminApi
  assets --> db
`,
    highlights: [
      "Storefront and admin both depend on the same live catalog data.",
      "Role-based access is enforced in admin routes, APIs, and middleware.",
      "Documentation pages now sit together at the end of the sidebar for handoff.",
    ],
    rows: [
      {
        id: "overview-configurator",
        title: "Configurator Experience",
        route: "/",
        audience: "Customers",
        type: "Page",
        summary:
          "Vehicle selection, seat customization, materials, headrest patching, and checkout prep.",
        dependencies: ["Public catalog APIs", "3D canvas", "Image pipeline"],
        notes:
          "This is the primary client-facing flow and consumes live brands, models, years, and materials.",
      },
      {
        id: "overview-admin",
        title: "Admin Workspace",
        route: "/admin/*",
        audience: "Internal team",
        type: "Page",
        summary: "Catalog management, docs, settings, users, trash, and reporting.",
        dependencies: ["Admin APIs", "RBAC", "NextAuth"],
        notes:
          "Admin pages are grouped by purpose so clients can understand where catalog, operations, and docs live.",
      },
      {
        id: "overview-api",
        title: "Shared API Surface",
        route: "/api/*",
        audience: "Storefront + Admin",
        type: "API",
        summary: "Catalog, auth, admin CRUD, dashboard analytics, and password reset routes.",
        dependencies: ["Database schema", "Session cookies"],
        notes:
          "Both the configurator and admin interface rely on this layer for live data and mutations.",
      },
      {
        id: "overview-data",
        title: "Data + Assets",
        route: "Database + generated textures",
        audience: "System",
        type: "System",
        summary:
          "Postgres stores catalog/auth data while the texture pipeline prepares 3D-ready assets.",
        dependencies: ["Postgres", "Headrest artwork utilities"],
        notes: "Image quality, soft delete, and RBAC depend on this shared backend layer.",
      },
    ],
  },
  {
    id: "client",
    label: "Client App",
    title: "Storefront / Configurator Flow",
    description:
      "Pages and systems used by shoppers while selecting a vehicle, customizing seats, and preparing checkout.",
    mermaid: `
flowchart TD
  landing["Landing + Vehicle Picker"] --> catalog["Catalog APIs"]
  catalog --> parts["Materials / Patch Selection"]
  parts --> artwork["Headrest Artwork Pipeline"]
  artwork --> canvas["3D Seat Canvas"]
  canvas --> checkout["Checkout / Saved Design"]
`,
    highlights: [
      "The client side is centered around one customization journey rather than many disconnected pages.",
      "Material and vehicle selectors pull from live APIs first and only fall back when needed.",
      "Headrest patch quality and memory usage improvements now feed this flow directly.",
    ],
    rows: [
      {
        id: "client-home",
        title: "Configurator Landing",
        route: "/",
        audience: "Customers",
        type: "Page",
        summary:
          "Entry point for make, model, and year selection before seat customization begins.",
        dependencies: ["GET /api/catalog", "Brand sidebar", "Responsive configurator shell"],
        notes:
          "If catalog routes fail, the client surfaces a clearer error state instead of raw JSON parse failures.",
      },
      {
        id: "client-parts",
        title: "Material + Patch Controls",
        route: "Part selector panels",
        audience: "Customers",
        type: "System",
        summary:
          "Handles middle/side/thread/headrest choices, uploads, gallery picks, and AI patching.",
        dependencies: ["GET /api/materials", "Headrest artwork helpers"],
        notes:
          "This is where headrest gallery/upload logic and fallback material handling were improved.",
      },
      {
        id: "client-canvas",
        title: "3D Seat Renderer",
        route: "Seat canvas",
        audience: "Customers",
        type: "System",
        summary: "Renders the seat model, textures, screenshots, and active patch placement.",
        dependencies: ["Three.js", "Generated textures", "Responsive controls"],
        notes:
          "Memory optimizations reduced texture, screenshot, and image overhead in this layer.",
      },
      {
        id: "client-checkout",
        title: "Checkout Data Layer",
        route: "Saved design / checkout helpers",
        audience: "Customers",
        type: "System",
        summary:
          "Persists selected configuration details for checkout without bloating local storage.",
        dependencies: ["Client storage", "Preview data formatting"],
        notes:
          "Preview image blobs were intentionally removed from saved payloads to cut memory use.",
      },
    ],
  },
  {
    id: "admin",
    label: "Admin Panel",
    title: "Admin Navigation + Responsibilities",
    description:
      "A categorized view of the internal pages your team and clients can use to manage the catalog and understand the product.",
    mermaid: `
flowchart LR
  dashboard["Dashboard"] --> catalog["Brands / Models / Materials / Years"]
  dashboard --> operations["Settings / Users / Password Reset"]
  dashboard --> docs["REST API / System Map"]
  catalog --> trash["Trash"]
  operations --> auth["RBAC + NextAuth"]
  docs --> handoff["Client Handoff"]
`,
    highlights: [
      "Sidebar pages are now grouped into Overview, Catalog, Administration, and Documentation.",
      "REST API sits at the end of the sidebar and the new System Map page lives directly below it.",
      "Owner-only tools stay inside the Administration group instead of being mixed into the catalog flow.",
    ],
    rows: [
      {
        id: "admin-dashboard",
        title: "Dashboard",
        route: "/admin/dashboard",
        audience: "Viewer+",
        type: "Page",
        summary:
          "Compact analytics overview for catalog health, growth, updates, and environment status.",
        dependencies: ["Dashboard API", "Charts", "Quick actions"],
        notes:
          "This page now works better on mobile and no longer stretches cards into oversized empty blocks.",
      },
      {
        id: "admin-catalog",
        title: "Catalog Pages",
        route: "/admin/brands, /models, /materials, /years, /trash",
        audience: "Viewer+ / Editor+",
        type: "Page",
        summary: "CRUD pages for the live catalog, with soft-delete routing through Trash.",
        dependencies: ["Admin CRUD APIs", "Toasts", "Responsive tables"],
        notes: "Delete actions now move records to Trash instead of removing them permanently.",
      },
      {
        id: "admin-operations",
        title: "Administration Pages",
        route: "/admin/settings, /users, /password-reset",
        audience: "Admin+ / Owner",
        type: "Page",
        summary: "Operational controls, access management, and recovery tools.",
        dependencies: ["RBAC", "Password reset APIs", "Session role checks"],
        notes:
          "The password reset page is restricted to the reserved owner email for extra safety.",
      },
      {
        id: "admin-docs",
        title: "Documentation Pages",
        route: "/admin/rest-api, /admin/system-map",
        audience: "Viewer+",
        type: "Page",
        summary:
          "Client-facing handoff pages that explain the live API and the overall product architecture.",
        dependencies: ["Endpoint catalog", "Mermaid renderer"],
        notes:
          "These pages are designed for handoff and discovery rather than day-to-day catalog editing.",
      },
    ],
  },
  {
    id: "api",
    label: "API & Data",
    title: "Route Groups + Data Ownership",
    description:
      "The main backend surfaces that power the configurator, admin workspace, auth, and generated assets.",
    mermaid: `
flowchart TD
  public["Public Catalog APIs"] --> db["Catalog Tables"]
  admin["Admin CRUD APIs"] --> db
  auth["Auth + Password Reset APIs"] --> users["Users / Sessions"]
  dashboard["Dashboard API"] --> analytics["Counts / Growth / Env status"]
  docs["REST API docs"] --> admin
  docs --> public
`,
    highlights: [
      "Public APIs support shoppers, while admin CRUD and dashboard APIs support internal workflows.",
      "Auth and password reset flows are separated from catalog CRUD for cleaner security boundaries.",
      "The REST API page and this System Map page give clients a non-code view of these route groups.",
    ],
    rows: [
      {
        id: "api-public",
        title: "Public Catalog Routes",
        route: "/api/catalog, /api/brands, /api/models, /api/years, /api/materials",
        audience: "Storefront",
        type: "API",
        summary: "Feeds the configurator with live makes, models, years, and materials.",
        dependencies: ["Catalog tables", "Soft-delete columns"],
        notes:
          "Routes now self-heal missing soft-delete columns instead of failing into fallback unnecessarily.",
      },
      {
        id: "api-admin",
        title: "Admin CRUD Routes",
        route: "/api/admin/* and CRUD resource routes",
        audience: "Admin panel",
        type: "API",
        summary:
          "Used by brands, models, materials, years, trash, users, settings, and dashboard pages.",
        dependencies: ["RBAC", "Shared request helpers", "Toasts"],
        notes:
          "Most admin screens now use the same feedback and error-handling path for consistency.",
      },
      {
        id: "api-auth",
        title: "Auth + Recovery Routes",
        route: "/api/auth/*",
        audience: "Storefront + Admin",
        type: "API",
        summary:
          "Handles sign-in, sign-up, forgot password, reset password, and protected session checks.",
        dependencies: ["NextAuth", "Users table", "Reset tokens"],
        notes:
          "Build-time auth secret handling was adjusted so production builds do not fail at import time.",
      },
      {
        id: "api-assets",
        title: "Artwork + Texture Systems",
        route: "Generated UV / artwork helpers",
        audience: "System",
        type: "System",
        summary: "Prepares sharper headrest patches and composes them onto the 3D seat textures.",
        dependencies: ["Canvas processing", "Texture utilities", "3D renderer"],
        notes:
          "White or light logos are preserved now because edge-only background removal is used.",
      },
    ],
  },
]

function toMermaidNodeId(value: string) {
  let normalized = value.toLowerCase().replaceAll(/[^a-z0-9]+/g, "_")
  while (normalized.startsWith("_")) normalized = normalized.slice(1)
  while (normalized.endsWith("_")) normalized = normalized.slice(0, -1)
  return normalized || "node"
}

function escapeMermaidLabel(value: string) {
  return value.replaceAll('"', "'")
}

function buildDependencyDiagram(section: SystemMapSection) {
  const lines = ["flowchart TD"]
  const dependencyIds = new Map<string, string>()

  for (const row of section.rows) {
    const rowId = `row_${toMermaidNodeId(row.id)}`
    lines.push(`  ${rowId}["${escapeMermaidLabel(row.title)}"]`)

    for (const dependency of row.dependencies) {
      const dependencyKey = dependency.toLowerCase()
      const dependencySeed = `${row.id}-${dependency}`
      const dependencyId =
        dependencyIds.get(dependencyKey) ?? `dep_${toMermaidNodeId(dependencySeed)}`

      if (!dependencyIds.has(dependencyKey)) {
        dependencyIds.set(dependencyKey, dependencyId)
        lines.push(`  ${dependencyId}["${escapeMermaidLabel(dependency)}"]`)
      }

      lines.push(`  ${rowId} --> ${dependencyId}`)
    }
  }

  return lines.join("\n")
}

function MermaidDiagram({
  chart,
  title,
  accentColor,
}: {
  chart: string
  title: string
  accentColor: string
}) {
  const theme = useTheme()
  const isDark = theme.palette.mode === "dark"
  const diagramId = useId().replaceAll(":", "")
  const [svg, setSvg] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let disposed = false
    setLoading(true)

    const renderDiagram = async () => {
      try {
        const { default: mermaid } = await import("mermaid")
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: isDark ? "dark" : "neutral",
          fontFamily: "inherit",
          flowchart: { curve: "basis", padding: 16 },
          themeVariables: isDark
            ? {
                primaryColor: "#1e293b",
                primaryTextColor: "#f1f5f9",
                primaryBorderColor: accentColor,
                lineColor: alpha(accentColor, 0.6),
                secondaryColor: "#0f172a",
                tertiaryColor: "#1e293b",
              }
            : {
                primaryColor: alpha(accentColor, 0.08),
                primaryTextColor: "#0f172a",
                primaryBorderColor: accentColor,
                lineColor: alpha(accentColor, 0.5),
              },
        })
        const { svg: renderedSvg } = await mermaid.render(
          `system-map-${diagramId}-${isDark ? "dark" : "light"}`,
          chart
        )
        if (!disposed) {
          setSvg(renderedSvg)
          setError("")
          setLoading(false)
        }
      } catch (renderError) {
        if (!disposed) {
          setSvg("")
          setError(
            renderError instanceof Error ? renderError.message : "Could not render this diagram."
          )
          setLoading(false)
        }
      }
    }

    void renderDiagram()
    return () => {
      disposed = true
    }
  }, [chart, diagramId, isDark, accentColor])

  return (
    <Card
      sx={{
        boxShadow: "none",
        height: "100%",
        bgcolor: "background.paper",
      }}
    >
      <CardContent
        sx={{
          p: 0,
          "&:last-child": { pb: 0 },
          height: "100%",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            px: 2.25,
            py: 1.5,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
            borderBottom: "1px solid",
            borderColor: "divider",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: accentColor,
                flexShrink: 0,
              }}
            />
            <Typography variant="subtitle2" fontWeight={800} sx={{ fontSize: 13 }}>
              {title}
            </Typography>
          </Box>
          <Tooltip title="Open in full">
            <IconButton size="small" sx={{ opacity: 0.5, "&:hover": { opacity: 1 } }}>
              <ZoomOutMapIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Tooltip>
        </Box>

        <Box sx={{ p: { xs: 1.5, sm: 2 }, flex: 1 }}>
          {loading && (
            <Stack spacing={1.25}>
              <Skeleton variant="rounded" height={24} width="60%" />
              <Skeleton variant="rounded" height={180} />
            </Stack>
          )}
          {!loading && error && (
            <Typography color="error.main" variant="body2">
              {error}
            </Typography>
          )}
          {!loading && !error && (
            <Box
              sx={{
                overflowX: "auto",
                "& svg": { width: "100%", height: "auto", minHeight: 160 },
              }}
              dangerouslySetInnerHTML={{ __html: svg }}
            />
          )}
        </Box>
      </CardContent>
    </Card>
  )
}

function SurfaceCard({
  row,
  isSelected,
  onClick,
}: {
  row: SystemRow
  isSelected: boolean
  onClick: () => void
}) {
  const theme = useTheme()
  const isDark = theme.palette.mode === "dark"
  const { color, Icon } = TYPE_CONFIG[row.type]

  const selectedBg = isDark ? alpha(color, 0.12) : alpha(color, 0.06)
  const defaultBg = isDark ? alpha(color, 0.04) : "background.paper"
  const hoverBg = isDark ? alpha(color, 0.1) : alpha(color, 0.05)
  const shadowAlpha = isDark ? 0.2 : 0.14

  return (
    <Box
      onClick={onClick}
      sx={{
        cursor: "pointer",
        borderRadius: 2.5,
        border: "1px solid",
        borderColor: isSelected ? color : "divider",
        p: { xs: 1.5, sm: 1.75 },
        display: "flex",
        flexDirection: "column",
        gap: 1,
        transition: "all 0.18s cubic-bezier(0.4,0,0.2,1)",
        bgcolor: isSelected ? selectedBg : defaultBg,
        "&:hover": {
          borderColor: color,
          bgcolor: hoverBg,
          transform: "translateY(-2px)",
          boxShadow: `0 4px 14px ${alpha(color, shadowAlpha)}`,
        },
        minHeight: 110,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Avatar
          sx={{
            width: 28,
            height: 28,
            bgcolor: alpha(color, isDark ? 0.2 : 0.12),
          }}
        >
          <Icon sx={{ fontSize: 14, color }} />
        </Avatar>
        <Chip
          size="small"
          label={row.type}
          sx={{
            height: 18,
            fontSize: "0.6rem",
            fontWeight: 700,
            bgcolor: alpha(color, isDark ? 0.18 : 0.1),
            color,
            border: "none",
          }}
        />
      </Box>

      <Box>
        <Typography variant="body2" fontWeight={800} sx={{ lineHeight: 1.3 }}>
          {row.title}
        </Typography>
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{
            display: "block",
            mt: 0.4,
            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
            fontSize: "0.65rem",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {row.route}
        </Typography>
      </Box>

      <Typography
        variant="caption"
        color="text.secondary"
        sx={{
          fontSize: "0.68rem",
          lineHeight: 1.4,
          display: "-webkit-box",
          WebkitLineClamp: 2,
          WebkitBoxOrient: "vertical",
          overflow: "hidden",
        }}
      >
        {row.summary}
      </Typography>

      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, flexWrap: "wrap", mt: "auto" }}>
        {row.dependencies.slice(0, 2).map((dep) => (
          <Chip
            key={dep}
            label={dep}
            size="small"
            sx={{ height: 16, fontSize: "0.55rem", bgcolor: "action.hover" }}
          />
        ))}
        {row.dependencies.length > 2 && (
          <Typography variant="caption" color="text.disabled" sx={{ fontSize: "0.55rem" }}>
            +{row.dependencies.length - 2} more
          </Typography>
        )}
      </Box>
    </Box>
  )
}

export default function SystemMapPage() {
  const theme = useTheme()
  const isDark = theme.palette.mode === "dark"
  const isMobile = useMediaQuery(theme.breakpoints.down("md"))
  const [currentTab, setCurrentTab] = useState<SystemTabId>("overview")
  const [viewMode, setViewMode] = useState<SystemViewMode>("diagrams")
  const [selectedRowId, setSelectedRowId] = useState<string>("")
  const [detailsOpen, setDetailsOpen] = useState(false)

  const activeSection =
    SYSTEM_SECTIONS.find((section) => section.id === currentTab) ?? SYSTEM_SECTIONS[0]
  const selectedRow =
    activeSection.rows.find((row) => row.id === selectedRowId) ?? activeSection.rows[0] ?? null
  const dependencyDiagram = buildDependencyDiagram(activeSection)
  const sectionColor = SECTION_COLORS[currentTab]

  const handleRowOpen = (rowId: string) => {
    setSelectedRowId(rowId)
    setDetailsOpen(true)
  }

  return (
    <Stack spacing={2.25}>
      {/* Header */}
      <Card
        sx={{
          boxShadow: "none",
          overflow: "hidden",
          position: "relative",
          bgcolor: "background.paper",
        }}
      >
        <CardContent
          sx={{ p: { xs: 1.75, sm: 2.25 }, "&:last-child": { pb: 0 }, position: "relative" }}
        >
          <Stack spacing={1.75}>
            {/* Title row */}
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
                  sx={{
                    width: 44,
                    height: 44,
                    bgcolor: alpha(sectionColor, isDark ? 0.2 : 0.12),
                    flexShrink: 0,
                  }}
                >
                  <AccountTreeIcon sx={{ color: sectionColor, fontSize: 22 }} />
                </Avatar>
                <Box>
                  <Typography
                    variant="h5"
                    fontWeight={800}
                    sx={{ lineHeight: 1.1, fontSize: { xs: "1.25rem", sm: "1.5rem" } }}
                  >
                    System Map
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.3 }}>
                    {activeSection.description}
                  </Typography>
                </Box>
              </Box>
              <Stack direction="row" spacing={1} flexShrink={0}>
                <Chip
                  icon={<HubIcon sx={{ fontSize: "14px !important" }} />}
                  label={`${activeSection.rows.length} surfaces`}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  icon={<AccountTreeIcon sx={{ fontSize: "14px !important" }} />}
                  label="Mermaid"
                  size="small"
                  sx={{
                    bgcolor: alpha(sectionColor, isDark ? 0.15 : 0.1),
                    color: sectionColor,
                    border: "none",
                    fontWeight: 700,
                  }}
                />
              </Stack>
            </Box>

            {/* Section tabs */}
            <Tabs
              value={currentTab}
              onChange={(_, value: SystemTabId) => {
                setCurrentTab(value)
                setSelectedRowId("")
                setDetailsOpen(false)
              }}
              variant="scrollable"
              allowScrollButtonsMobile
              TabIndicatorProps={{ style: { backgroundColor: sectionColor } }}
              sx={{
                minHeight: 44,
                "& .MuiTab-root": {
                  minHeight: 44,
                  textTransform: "none",
                  fontWeight: 700,
                  fontSize: 13,
                  "&.Mui-selected": { color: sectionColor },
                },
              }}
            >
              {SYSTEM_SECTIONS.map((section) => (
                <Tab key={section.id} value={section.id} label={section.label} />
              ))}
            </Tabs>

            {/* View mode tabs */}
            <Box
              sx={{
                display: "flex",
                gap: 0.75,
                pb: 1.75,
              }}
            >
              {(["diagrams", "inventory"] as SystemViewMode[]).map((mode) => {
                const modeActiveBg = alpha(sectionColor, isDark ? 0.15 : 0.08)
                return (
                  <Box
                    key={mode}
                    onClick={() => setViewMode(mode)}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.6,
                      px: 1.5,
                      py: 0.6,
                      borderRadius: 99,
                      cursor: "pointer",
                      border: "1px solid",
                      borderColor: viewMode === mode ? sectionColor : "divider",
                      bgcolor: viewMode === mode ? modeActiveBg : "transparent",
                      color: viewMode === mode ? sectionColor : "text.secondary",
                      fontWeight: 700,
                      fontSize: 12,
                      transition: "all 0.15s",
                      "&:hover": {
                        borderColor: sectionColor,
                        bgcolor: alpha(sectionColor, 0.06),
                      },
                      userSelect: "none",
                    }}
                  >
                    {mode === "diagrams" ? (
                      <AccountTreeIcon sx={{ fontSize: 14 }} />
                    ) : (
                      <Inventory2Icon sx={{ fontSize: 14 }} />
                    )}
                    <Typography sx={{ fontSize: "inherit", fontWeight: "inherit", lineHeight: 1 }}>
                      {mode === "diagrams" ? "Diagrams" : "Inventory"}
                    </Typography>
                  </Box>
                )
              })}
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {viewMode === "diagrams" ? (
        <Stack spacing={2}>
          {/* Diagrams */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1fr) minmax(0, 1fr)" },
              gap: 2,
              alignItems: "stretch",
            }}
          >
            <MermaidDiagram
              chart={activeSection.mermaid}
              title={activeSection.title}
              accentColor={sectionColor}
            />
            <MermaidDiagram
              chart={dependencyDiagram}
              title={`${activeSection.label} — dependency map`}
              accentColor={sectionColor}
            />
          </Box>

          {/* Highlights */}
          <Card
            sx={{
              boxShadow: "none",
              bgcolor: "background.paper",
            }}
          >
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, "&:last-child": { pb: { xs: 1.5, sm: 2 } } }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 1.25 }}>
                <LightbulbIcon sx={{ fontSize: 16, color: sectionColor }} />
                <Typography variant="subtitle2" fontWeight={800} sx={{ color: sectionColor }}>
                  Key Insights
                </Typography>
              </Box>
              <Stack spacing={0.75}>
                {activeSection.highlights.map((highlight, i) => (
                  <Box key={i} sx={{ display: "flex", gap: 1, alignItems: "flex-start" }}>
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        bgcolor: sectionColor,
                        mt: 0.7,
                        flexShrink: 0,
                      }}
                    />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ fontSize: 13, lineHeight: 1.6 }}
                    >
                      {highlight}
                    </Typography>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>

          {/* Surface cards */}
          <Card sx={{ boxShadow: "none", bgcolor: "background.paper" }}>
            <CardContent sx={{ p: { xs: 1.5, sm: 2 }, "&:last-child": { pb: { xs: 1.5, sm: 2 } } }}>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  mb: 1.5,
                }}
              >
                <Typography variant="subtitle2" fontWeight={800}>
                  Surfaces
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Click a card to inspect
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: {
                    xs: "1fr",
                    sm: "repeat(2, minmax(0,1fr))",
                    xl: "repeat(4, minmax(0,1fr))",
                  },
                  gap: { xs: 1, sm: 1.25 },
                }}
              >
                {activeSection.rows.map((row) => (
                  <SurfaceCard
                    key={row.id}
                    row={row}
                    isSelected={selectedRow?.id === row.id}
                    onClick={() => handleRowOpen(row.id)}
                  />
                ))}
              </Box>
            </CardContent>
          </Card>
        </Stack>
      ) : (
        /* Inventory table */
        <Card sx={{ boxShadow: "none", bgcolor: "background.paper", overflow: "hidden" }}>
          <Box
            sx={{
              px: 2.25,
              py: 1.5,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid",
              borderColor: "divider",
            }}
          >
            <Box>
              <Typography variant="subtitle1" fontWeight={800}>
                {activeSection.label} Inventory
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {activeSection.rows.length} surfaces
              </Typography>
            </Box>
            <Chip
              size="small"
              label={`${activeSection.rows.length} rows`}
              sx={{
                bgcolor: alpha(sectionColor, isDark ? 0.15 : 0.1),
                color: sectionColor,
                fontWeight: 700,
                border: "none",
              }}
            />
          </Box>

          {isMobile ? (
            /* Mobile card list */
            <Stack spacing={0} divider={<Divider />}>
              {activeSection.rows.map((row) => {
                const { color, Icon } = TYPE_CONFIG[row.type]
                return (
                  <Box
                    key={row.id}
                    onClick={() => handleRowOpen(row.id)}
                    sx={{
                      px: 2,
                      py: 1.5,
                      cursor: "pointer",
                      display: "flex",
                      gap: 1.5,
                      alignItems: "flex-start",
                      "&:hover": { bgcolor: "action.hover" },
                      transition: "background 0.15s",
                    }}
                  >
                    <Avatar
                      sx={{ width: 32, height: 32, bgcolor: alpha(color, 0.12), flexShrink: 0 }}
                    >
                      <Icon sx={{ fontSize: 15, color }} />
                    </Avatar>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.3 }}>
                        <Typography variant="body2" fontWeight={800} noWrap>
                          {row.title}
                        </Typography>
                        <Chip
                          size="small"
                          label={row.type}
                          sx={{
                            height: 16,
                            fontSize: "0.58rem",
                            fontWeight: 700,
                            bgcolor: alpha(color, 0.1),
                            color,
                            border: "none",
                            flexShrink: 0,
                          }}
                        />
                      </Box>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          fontFamily: "ui-monospace, monospace",
                          fontSize: "0.65rem",
                          display: "block",
                          mb: 0.4,
                        }}
                        noWrap
                      >
                        {row.route}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontSize: "0.7rem", lineHeight: 1.5 }}
                      >
                        {row.summary}
                      </Typography>
                    </Box>
                    <OpenInFullIcon
                      sx={{ fontSize: 14, color: "text.disabled", flexShrink: 0, mt: 0.25 }}
                    />
                  </Box>
                )
              })}
            </Stack>
          ) : (
            <TableContainer>
              <Table sx={{ minWidth: 760 }}>
                <TableHead>
                  <TableRow sx={{ bgcolor: isDark ? alpha("#fff", 0.02) : alpha("#000", 0.02) }}>
                    {["Surface", "Route / Scope", "Audience", "Type", "Summary", ""].map((col) => (
                      <TableCell
                        key={col}
                        sx={{
                          fontWeight: 800,
                          fontSize: 12,
                          py: 1.25,
                          color: "text.secondary",
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                        }}
                      >
                        {col}
                      </TableCell>
                    ))}
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activeSection.rows.map((row) => {
                    const { color, Icon } = TYPE_CONFIG[row.type]
                    return (
                      <TableRow
                        hover
                        key={row.id}
                        onClick={() => handleRowOpen(row.id)}
                        sx={{
                          cursor: "pointer",
                          "&:hover": { bgcolor: alpha(sectionColor, isDark ? 0.06 : 0.03) },
                        }}
                      >
                        <TableCell sx={{ minWidth: 180 }}>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <Avatar sx={{ width: 26, height: 26, bgcolor: alpha(color, 0.12) }}>
                              <Icon sx={{ fontSize: 13, color }} />
                            </Avatar>
                            <Typography variant="body2" fontWeight={800}>
                              {row.title}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell
                          sx={{
                            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                            fontSize: 12,
                            color: "text.secondary",
                            maxWidth: 200,
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{ fontFamily: "inherit", fontSize: "inherit", display: "block" }}
                            noWrap
                          >
                            {row.route}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Typography variant="caption" color="text.secondary">
                            {row.audience}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            size="small"
                            label={row.type}
                            sx={{
                              height: 20,
                              fontSize: "0.65rem",
                              fontWeight: 700,
                              bgcolor: alpha(color, isDark ? 0.15 : 0.1),
                              color,
                              border: "none",
                            }}
                          />
                        </TableCell>
                        <TableCell sx={{ minWidth: 260, maxWidth: 360 }}>
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ lineHeight: 1.5 }}
                          >
                            {row.summary}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Tooltip title="View details">
                            <IconButton
                              size="small"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleRowOpen(row.id)
                              }}
                              sx={{ color: "text.disabled", "&:hover": { color: sectionColor } }}
                            >
                              <OpenInFullIcon sx={{ fontSize: 15 }} />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Card>
      )}

      {/* Details drawer */}
      <Drawer
        anchor="right"
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 440 },
            borderTopLeftRadius: isMobile ? 0 : 16,
            borderBottomLeftRadius: isMobile ? 0 : 16,
            bgcolor: "background.paper",
          },
        }}
      >
        {selectedRow
          ? (() => {
              const { color, Icon } = TYPE_CONFIG[selectedRow.type]
              return (
                <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
                  {/* Drawer header */}
                  <Box
                    sx={{
                      p: 2.5,
                      background: isDark
                        ? `linear-gradient(135deg, ${alpha(color, 0.18)} 0%, transparent 100%)`
                        : `linear-gradient(135deg, ${alpha(color, 0.1)} 0%, transparent 100%)`,
                      borderBottom: "1px solid",
                      borderColor: "divider",
                      position: "relative",
                      overflow: "hidden",
                    }}
                  >
                    <Box
                      sx={{
                        position: "absolute",
                        top: -30,
                        right: -30,
                        width: 100,
                        height: 100,
                        borderRadius: "50%",
                        background: `radial-gradient(circle, ${alpha(color, 0.2)} 0%, transparent 70%)`,
                        pointerEvents: "none",
                      }}
                    />
                    <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.5 }}>
                      <Avatar
                        sx={{ width: 40, height: 40, bgcolor: alpha(color, isDark ? 0.25 : 0.15) }}
                      >
                        <Icon sx={{ color, fontSize: 20 }} />
                      </Avatar>
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="overline"
                          sx={{ color, fontSize: "0.65rem", letterSpacing: "0.1em" }}
                        >
                          {activeSection.label} · {selectedRow.type}
                        </Typography>
                        <Typography
                          variant="h6"
                          fontWeight={800}
                          sx={{ lineHeight: 1.2, mt: 0.25 }}
                        >
                          {selectedRow.title}
                        </Typography>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ mt: 0.5, lineHeight: 1.5 }}
                        >
                          {selectedRow.summary}
                        </Typography>
                      </Box>
                    </Box>

                    <Stack
                      direction="row"
                      spacing={0.75}
                      sx={{ mt: 1.5 }}
                      flexWrap="wrap"
                      useFlexGap
                    >
                      <Chip
                        size="small"
                        label={selectedRow.type}
                        sx={{
                          bgcolor: alpha(color, isDark ? 0.2 : 0.12),
                          color,
                          fontWeight: 700,
                          border: "none",
                          height: 22,
                          fontSize: "0.65rem",
                        }}
                      />
                      <Chip
                        size="small"
                        label={selectedRow.audience}
                        variant="outlined"
                        sx={{ height: 22, fontSize: "0.65rem" }}
                      />
                    </Stack>
                  </Box>

                  {/* Drawer body */}
                  <Box sx={{ flex: 1, overflowY: "auto", p: 2.25 }}>
                    <Stack spacing={1.5}>
                      {/* Route */}
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            textTransform: "uppercase",
                            letterSpacing: "0.07em",
                            fontWeight: 700,
                            fontSize: "0.62rem",
                          }}
                        >
                          Route / Scope
                        </Typography>
                        <Box
                          sx={{
                            mt: 0.75,
                            p: 1.25,
                            borderRadius: 2,
                            bgcolor: isDark ? alpha("#fff", 0.04) : alpha("#000", 0.03),
                            border: "1px solid",
                            borderColor: "divider",
                            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                            fontSize: 13,
                            color: "text.primary",
                            lineHeight: 1.6,
                          }}
                        >
                          {selectedRow.route}
                        </Box>
                      </Box>

                      <Divider />

                      {/* Dependencies */}
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            textTransform: "uppercase",
                            letterSpacing: "0.07em",
                            fontWeight: 700,
                            fontSize: "0.62rem",
                          }}
                        >
                          Dependencies
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={0.75}
                          useFlexGap
                          flexWrap="wrap"
                          sx={{ mt: 0.75 }}
                        >
                          {selectedRow.dependencies.map((dep) => (
                            <Chip
                              key={dep}
                              size="small"
                              label={dep}
                              sx={{
                                height: 22,
                                fontSize: "0.65rem",
                                bgcolor: alpha(color, isDark ? 0.12 : 0.08),
                                color: isDark ? alpha(color, 0.9) : color,
                                fontWeight: 600,
                                border: "none",
                              }}
                            />
                          ))}
                        </Stack>
                      </Box>

                      <Divider />

                      {/* Notes */}
                      <Box>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            textTransform: "uppercase",
                            letterSpacing: "0.07em",
                            fontWeight: 700,
                            fontSize: "0.62rem",
                          }}
                        >
                          Implementation Notes
                        </Typography>
                        <Box
                          sx={{
                            mt: 0.75,
                            p: 1.5,
                            borderRadius: 2,
                            border: "1px solid",
                            borderColor: "divider",
                            bgcolor: "action.hover",
                          }}
                        >
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{ lineHeight: 1.7 }}
                          >
                            {selectedRow.notes}
                          </Typography>
                        </Box>
                      </Box>
                    </Stack>
                  </Box>
                </Box>
              )
            })()
          : null}
      </Drawer>
    </Stack>
  )
}
