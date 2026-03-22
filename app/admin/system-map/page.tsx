"use client"

import {
  AccountTree as AccountTreeIcon,
  Hub as HubIcon,
  Inventory2 as Inventory2Icon,
  OpenInFull as OpenInFullIcon,
} from "@mui/icons-material"
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Drawer,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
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

  while (normalized.startsWith("_")) {
    normalized = normalized.slice(1)
  }

  while (normalized.endsWith("_")) {
    normalized = normalized.slice(0, -1)
  }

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

function MermaidDiagram({ chart, title }: { chart: string; title: string }) {
  const theme = useTheme()
  const diagramId = useId().replaceAll(":", "")
  const [svg, setSvg] = useState("")
  const [error, setError] = useState("")

  useEffect(() => {
    let disposed = false

    const renderDiagram = async () => {
      try {
        const { default: mermaid } = await import("mermaid")
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: theme.palette.mode === "dark" ? "dark" : "neutral",
          fontFamily: "inherit",
          flowchart: {
            curve: "basis",
          },
        })
        const { svg: renderedSvg } = await mermaid.render(
          `system-map-${diagramId}-${theme.palette.mode}`,
          chart
        )

        if (!disposed) {
          setSvg(renderedSvg)
          setError("")
        }
      } catch (renderError) {
        if (!disposed) {
          setSvg("")
          setError(
            renderError instanceof Error ? renderError.message : "Could not render this diagram."
          )
        }
      }
    }

    void renderDiagram()

    return () => {
      disposed = true
    }
  }, [chart, diagramId, theme.palette.mode])

  return (
    <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none", height: "100%" }}>
      <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
        <Typography variant="h6" fontWeight={800} sx={{ mb: 0.75 }}>
          {title}
        </Typography>
        {error ? (
          <Typography color="error.main" variant="body2">
            {error}
          </Typography>
        ) : (
          <Box
            sx={{
              mt: 1,
              overflowX: "auto",
              "& svg": {
                width: "100%",
                height: "auto",
              },
            }}
            dangerouslySetInnerHTML={{ __html: svg }}
          />
        )}
      </CardContent>
    </Card>
  )
}

export default function SystemMapPage() {
  const theme = useTheme()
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

  return (
    <Stack spacing={2.25}>
      <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
        <CardContent sx={{ p: 2.25, "&:last-child": { pb: 2.25 } }}>
          <Stack spacing={1.5}>
            <Stack
              direction={{ xs: "column", lg: "row" }}
              spacing={1.5}
              justifyContent="space-between"
              alignItems={{ xs: "flex-start", lg: "center" }}
            >
              <Box>
                <Typography variant="h4" fontWeight={800}>
                  System Map
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5, maxWidth: 720 }}>
                  Visual architecture for the storefront, admin, APIs, and shared data flows.
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip icon={<AccountTreeIcon />} label="Mermaid diagrams" color="primary" />
                <Chip
                  icon={<HubIcon />}
                  label={`${activeSection.rows.length} surfaces`}
                  variant="outlined"
                />
              </Stack>
            </Stack>

            <Tabs
              value={currentTab}
              onChange={(_, value: SystemTabId) => {
                setCurrentTab(value)
                setSelectedRowId("")
                setDetailsOpen(false)
              }}
              variant="scrollable"
              allowScrollButtonsMobile
              sx={{
                minHeight: 46,
                "& .MuiTab-root": {
                  minHeight: 46,
                  textTransform: "none",
                  fontWeight: 800,
                },
              }}
            >
              {SYSTEM_SECTIONS.map((section) => (
                <Tab key={section.id} value={section.id} label={section.label} />
              ))}
            </Tabs>

            <Tabs
              value={viewMode}
              onChange={(_, value: SystemViewMode) => setViewMode(value)}
              variant="scrollable"
              allowScrollButtonsMobile
              sx={{
                minHeight: 38,
                "& .MuiTab-root": {
                  minHeight: 38,
                  textTransform: "none",
                  fontWeight: 700,
                },
              }}
            >
              <Tab
                value="diagrams"
                icon={<AccountTreeIcon fontSize="small" />}
                iconPosition="start"
                label="Diagrams"
              />
              <Tab
                value="inventory"
                icon={<Inventory2Icon fontSize="small" />}
                iconPosition="start"
                label="Inventory"
              />
            </Tabs>
          </Stack>
        </CardContent>
      </Card>

      {viewMode === "diagrams" ? (
        <Stack spacing={2}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", xl: "minmax(0, 1fr) minmax(0, 1fr)" },
              gap: 2,
              alignItems: "stretch",
            }}
          >
            <MermaidDiagram chart={activeSection.mermaid} title={activeSection.title} />
            <MermaidDiagram
              chart={dependencyDiagram}
              title={`${activeSection.label} dependencies`}
            />
          </Box>

          <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
            <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
              <Stack spacing={1.25}>
                <Stack
                  direction={{ xs: "column", sm: "row" }}
                  spacing={1}
                  alignItems={{ xs: "flex-start", sm: "center" }}
                  justifyContent="space-between"
                >
                  <Typography variant="subtitle1" fontWeight={800}>
                    Surfaces
                  </Typography>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                    {activeSection.highlights.map((highlight) => (
                      <Chip
                        key={highlight}
                        size="small"
                        variant="outlined"
                        label={highlight}
                        sx={{ maxWidth: { xs: "100%", md: 280 } }}
                      />
                    ))}
                  </Stack>
                </Stack>

                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      md: "repeat(2, minmax(0, 1fr))",
                      xl: "repeat(4, minmax(0, 1fr))",
                    },
                    gap: 1.25,
                  }}
                >
                  {activeSection.rows.map((row) => (
                    <Button
                      key={row.id}
                      variant="outlined"
                      onClick={() => {
                        setSelectedRowId(row.id)
                        setDetailsOpen(true)
                      }}
                      sx={{
                        justifyContent: "flex-start",
                        textAlign: "left",
                        borderRadius: 2.5,
                        borderColor:
                          selectedRow?.id === row.id
                            ? "primary.main"
                            : alpha(theme.palette.divider, 1),
                        p: 1.5,
                        minHeight: 98,
                      }}
                    >
                      <Stack spacing={0.5} sx={{ alignItems: "flex-start" }}>
                        <Chip size="small" label={row.type} color="primary" variant="outlined" />
                        <Typography variant="body2" fontWeight={800}>
                          {row.title}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{
                            fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                            whiteSpace: "normal",
                          }}
                        >
                          {row.route}
                        </Typography>
                      </Stack>
                    </Button>
                  ))}
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      ) : (
        <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
          <CardContent sx={{ p: 0, "&:last-child": { pb: 0 } }}>
            <Box sx={{ px: 2.25, py: 1.5 }}>
              <Typography variant="h6" fontWeight={800}>
                {activeSection.label} Inventory
              </Typography>
            </Box>
            <Divider />
            <TableContainer sx={{ overflowX: "auto" }}>
              <Table sx={{ minWidth: 760 }}>
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 800 }}>Surface</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Route / Scope</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Audience</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Type</TableCell>
                    <TableCell sx={{ fontWeight: 800 }}>Summary</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 800 }}>
                      Details
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activeSection.rows.map((row) => (
                    <TableRow hover key={row.id}>
                      <TableCell sx={{ minWidth: 180 }}>
                        <Typography variant="body2" fontWeight={800}>
                          {row.title}
                        </Typography>
                      </TableCell>
                      <TableCell
                        sx={{
                          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                          fontSize: 13,
                          color: "text.secondary",
                        }}
                      >
                        {row.route}
                      </TableCell>
                      <TableCell>{row.audience}</TableCell>
                      <TableCell>
                        <Chip size="small" label={row.type} variant="outlined" />
                      </TableCell>
                      <TableCell sx={{ minWidth: 260 }}>{row.summary}</TableCell>
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          startIcon={<OpenInFullIcon />}
                          onClick={() => {
                            setSelectedRowId(row.id)
                            setDetailsOpen(true)
                          }}
                        >
                          Open
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      <Drawer
        anchor="right"
        open={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 420 },
            borderTopLeftRadius: isMobile ? 0 : 20,
            borderBottomLeftRadius: isMobile ? 0 : 20,
          },
        }}
      >
        <Box sx={{ p: 2.25, display: "flex", flexDirection: "column", gap: 2, height: "100%" }}>
          <Box>
            <Typography variant="overline" color="text.secondary" sx={{ letterSpacing: "0.08em" }}>
              {activeSection.label} details
            </Typography>
            <Typography variant="h5" fontWeight={800} sx={{ mt: 0.5 }}>
              {selectedRow?.title ?? "Select a row"}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
              {selectedRow?.summary ??
                "Choose a route, page, or system from the table to inspect its responsibilities."}
            </Typography>
          </Box>

          {selectedRow ? (
            <>
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap">
                <Chip size="small" color="primary" label={selectedRow.type} />
                <Chip size="small" variant="outlined" label={selectedRow.audience} />
              </Stack>

              <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
                <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                  <Typography variant="body2" fontWeight={800}>
                    Route / Scope
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.75, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}
                  >
                    {selectedRow.route}
                  </Typography>
                </CardContent>
              </Card>

              <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
                <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                  <Typography variant="body2" fontWeight={800}>
                    Dependencies
                  </Typography>
                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ mt: 1 }}>
                    {selectedRow.dependencies.map((dependency) => (
                      <Chip key={dependency} size="small" label={dependency} />
                    ))}
                  </Stack>
                </CardContent>
              </Card>

              <Card sx={{ border: "1px solid", borderColor: "divider", boxShadow: "none" }}>
                <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                  <Typography variant="body2" fontWeight={800}>
                    Implementation Notes
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>
                    {selectedRow.notes}
                  </Typography>
                </CardContent>
              </Card>
            </>
          ) : null}
        </Box>
      </Drawer>
    </Stack>
  )
}
