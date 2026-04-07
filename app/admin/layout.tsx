"use client"

import {
  AccountTree as AccountTreeIcon,
  AdminPanelSettings as AdminPanelSettingsIcon,
  Api as ApiIcon,
  BarChart as BarChartIcon,
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
  CalendarToday as YearIcon,
  Category as CategoryIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Close as CloseIcon,
  Dashboard as DashboardIcon,
  DeleteSweep as DeleteSweepIcon,
  DirectionsCar as ModelIcon,
  History as HistoryIcon,
  LockReset as LockResetIcon,
  Logout as LogoutIcon,
  Menu as MenuIcon,
  Settings as SettingsIcon,
  Texture as TextureIcon,
} from "@mui/icons-material"
// MUI Imports
import {
  AppBar,
  Box,
  Button,
  Chip,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from "@mui/material"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { SessionProvider, signOut, useSession } from "next-auth/react"
import * as React from "react"
import { Toaster } from "sonner"

import ThemeRegistry, { ColorModeContext } from "@/components/ThemeRegistry/ThemeRegistry"
import {
  ADMIN_NAV_ITEMS,
  ADMIN_NAV_SECTIONS,
  ADMIN_ROLE_LABELS,
  canAccessPasswordReset,
  hasRequiredRole,
  normalizeAdminRole,
} from "@/lib/admin-rbac"

const expandedDrawerWidth = 236
const collapsedDrawerWidth = 78

type SidebarNavItem = {
  text: string
  href: string
  icon: React.ReactNode
  section: (typeof ADMIN_NAV_SECTIONS)[number]
}

type SidebarNavSection = {
  title: (typeof ADMIN_NAV_SECTIONS)[number]
  items: SidebarNavItem[]
}

function getNavIcon(href: string) {
  switch (href) {
    case "/admin/dashboard": {
      return <DashboardIcon />
    }
    case "/admin/brands": {
      return <CategoryIcon />
    }
    case "/admin/rest-api": {
      return <ApiIcon />
    }
    case "/admin/models": {
      return <ModelIcon />
    }
    case "/admin/materials": {
      return <TextureIcon />
    }
    case "/admin/years": {
      return <YearIcon />
    }
    case "/admin/trash": {
      return <DeleteSweepIcon />
    }
    case "/admin/users": {
      return <AdminPanelSettingsIcon />
    }
    case "/admin/password-reset": {
      return <LockResetIcon />
    }
    case "/admin/system-map": {
      return <AccountTreeIcon />
    }
    case "/admin/analytics": {
      return <BarChartIcon />
    }
    case "/admin/audit-log": {
      return <HistoryIcon />
    }
    default: {
      return <SettingsIcon />
    }
  }
}

function SidebarHeader({
  currentRole,
  isCompactNav,
  setMobileNavOpen,
  setSidebarCollapsed,
  sidebarCollapsed,
}: {
  currentRole: keyof typeof ADMIN_ROLE_LABELS
  isCompactNav: boolean
  setMobileNavOpen: React.Dispatch<React.SetStateAction<boolean>>
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>
  sidebarCollapsed: boolean
}) {
  const isDesktopCollapsed = sidebarCollapsed && !isCompactNav

  return (
    <Box
      sx={{
        p: { xs: 1.5, lg: isDesktopCollapsed ? 0.75 : 1 },
        display: "flex",
        flexDirection: isDesktopCollapsed ? "column" : "row",
        alignItems: "center",
        justifyContent: isDesktopCollapsed ? "center" : "space-between",
        gap: isDesktopCollapsed ? 0.75 : 1,
      }}
    >
      <SidebarBrandBlock currentRole={currentRole} isDesktopCollapsed={isDesktopCollapsed} />
      <SidebarHeaderAction
        isCompactNav={isCompactNav}
        setMobileNavOpen={setMobileNavOpen}
        setSidebarCollapsed={setSidebarCollapsed}
        sidebarCollapsed={sidebarCollapsed}
      />
    </Box>
  )
}

function SidebarBrandBlock({
  currentRole,
  isDesktopCollapsed,
}: {
  currentRole: keyof typeof ADMIN_ROLE_LABELS
  isDesktopCollapsed: boolean
}) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: isDesktopCollapsed ? 0 : 1,
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          height: 40,
          width: isDesktopCollapsed ? 40 : "auto",
          minWidth: isDesktopCollapsed ? 40 : "auto",
          borderRadius: isDesktopCollapsed ? 1.75 : 1,
          bgcolor: "background.paper",
          border: "1px solid",
          borderColor: "divider",
          display: "grid",
          placeItems: "center",
          overflow: "hidden",
          boxShadow: isDesktopCollapsed ? "0 8px 18px rgba(15, 23, 42, 0.08)" : "none",
        }}
      >
        <Box
          component="img"
          src="/logo.jpg"
          alt="Logo"
          sx={{
            width: isDesktopCollapsed ? 26 : "auto",
            height: isDesktopCollapsed ? 26 : 40,
            objectFit: "contain",
            display: "block",
          }}
        />
      </Box>
      {isDesktopCollapsed ? null : (
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1, fontSize: "1.05rem" }}>
            Admin Panel
          </Typography>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: "block", lineHeight: 1.1, mt: 0.15 }}
          >
            Configurator
          </Typography>
          <Typography
            variant="caption"
            color="primary.main"
            fontWeight={700}
            sx={{ display: "block", mt: 0.35, lineHeight: 1 }}
          >
            {ADMIN_ROLE_LABELS[currentRole]}
          </Typography>
        </Box>
      )}
    </Box>
  )
}

function SidebarHeaderAction({
  isCompactNav,
  setMobileNavOpen,
  setSidebarCollapsed,
  sidebarCollapsed,
}: {
  isCompactNav: boolean
  setMobileNavOpen: React.Dispatch<React.SetStateAction<boolean>>
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>
  sidebarCollapsed: boolean
}) {
  if (isCompactNav) {
    return (
      <IconButton
        size="small"
        color="inherit"
        onClick={() => setMobileNavOpen(false)}
        aria-label="Close sidebar"
      >
        <CloseIcon />
      </IconButton>
    )
  }

  return (
    <Tooltip title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} placement="right">
      <IconButton
        size="small"
        color="inherit"
        onClick={() => setSidebarCollapsed((previous) => !previous)}
        aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
      >
        {sidebarCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
      </IconButton>
    </Tooltip>
  )
}

function SidebarNavButton({
  children,
  isDesktopCollapsed,
  title,
}: {
  children: React.ReactElement
  isDesktopCollapsed: boolean
  title: string
}) {
  return isDesktopCollapsed ? (
    <Tooltip title={title} placement="right">
      {children}
    </Tooltip>
  ) : (
    children
  )
}

function SidebarIconAction({ children, title }: { children: React.ReactElement; title: string }) {
  return (
    <Tooltip title={title} placement="right">
      {children}
    </Tooltip>
  )
}

function SidebarLinks({
  isCompactNav,
  navSections,
  pathname,
  setMobileNavOpen,
  sidebarCollapsed,
}: {
  isCompactNav: boolean
  navSections: SidebarNavSection[]
  pathname: string
  setMobileNavOpen: React.Dispatch<React.SetStateAction<boolean>>
  sidebarCollapsed: boolean
}) {
  const isDesktopCollapsed = sidebarCollapsed && !isCompactNav

  return (
    <Box sx={{ px: { xs: 1.25, lg: isDesktopCollapsed ? 0.75 : 1.25 } }}>
      {navSections.map((section, index) => (
        <Box key={section.title} sx={{ mb: 0.5 }}>
          {index > 0 && <Divider sx={{ mb: 0.5, mx: 1 }} />}
          <List disablePadding>
            {section.items.map((item) => (
              <ListItem key={item.text} disablePadding sx={{ mb: 0.25 }}>
                <SidebarNavButton isDesktopCollapsed={isDesktopCollapsed} title={item.text}>
                  <ListItemButton
                    component={Link}
                    href={item.href}
                    selected={pathname.startsWith(item.href)}
                    onClick={() => {
                      if (isCompactNav) {
                        setMobileNavOpen(false)
                      }
                    }}
                    sx={{
                      borderRadius: 2,
                      minHeight: { xs: 46, lg: isDesktopCollapsed ? 34 : 36 },
                      px: { xs: 1.25, lg: isDesktopCollapsed ? 1 : 1.25 },
                      justifyContent: isDesktopCollapsed ? "center" : "flex-start",
                      "&.Mui-selected": {
                        bgcolor: "primary.main",
                        color: "primary.contrastText",
                        "&:hover": {
                          bgcolor: "primary.dark",
                        },
                        "& .MuiListItemIcon-root": {
                          color: "primary.contrastText",
                        },
                      },
                    }}
                  >
                    <ListItemIcon
                      sx={{
                        minWidth: isDesktopCollapsed ? 0 : 38,
                        mr: isDesktopCollapsed ? 0 : 0.5,
                        justifyContent: "center",
                        color: pathname.startsWith(item.href) ? "inherit" : undefined,
                      }}
                    >
                      {item.icon}
                    </ListItemIcon>
                    {isDesktopCollapsed ? null : (
                      <ListItemText
                        primary={item.text}
                        primaryTypographyProps={{ fontWeight: "medium" }}
                      />
                    )}
                  </ListItemButton>
                </SidebarNavButton>
              </ListItem>
            ))}
          </List>
        </Box>
      ))}
    </Box>
  )
}

function SidebarFooter({
  isCompactNav,
  profileEmail,
  sidebarCollapsed,
}: {
  isCompactNav: boolean
  profileEmail: string
  sidebarCollapsed: boolean
}) {
  const theme = useTheme()
  const colorMode = React.useContext(ColorModeContext)
  const isDesktopCollapsed = sidebarCollapsed && !isCompactNav
  const showExpandedFooter = !isDesktopCollapsed
  const modeLabel = theme.palette.mode === "dark" ? "Dark Mode" : "Light Mode"
  const toggleIcon = theme.palette.mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />

  return (
    <Box sx={{ mt: "auto", p: { xs: 1.25, lg: isDesktopCollapsed ? 0.75 : 1.25 } }}>
      <Divider sx={{ mb: isDesktopCollapsed ? 1 : 2 }} />

      {showExpandedFooter ? (
        <Box
          sx={{
            mb: 1,
            px: 1.25,
            py: 0.75,
            borderRadius: 2,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1,
          }}
        >
          <Box sx={{ minWidth: 0 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", lineHeight: 1.2 }}
            >
              Signed in as
            </Typography>
            <Typography
              variant="caption"
              fontWeight={600}
              sx={{ display: "block", wordBreak: "break-all", lineHeight: 1.3, mt: 0.25 }}
            >
              {profileEmail}
            </Typography>
          </Box>
          <SidebarIconAction title={modeLabel}>
            <IconButton
              onClick={colorMode.toggleColorMode}
              color="inherit"
              size="small"
              aria-label="Toggle dark mode"
              sx={{ flexShrink: 0 }}
            >
              {toggleIcon}
            </IconButton>
          </SidebarIconAction>
        </Box>
      ) : (
        <Box sx={{ display: "flex", justifyContent: "center", mb: 0.5 }}>
          <SidebarIconAction title={modeLabel}>
            <IconButton
              onClick={colorMode.toggleColorMode}
              color="inherit"
              size="small"
              aria-label="Toggle dark mode"
            >
              {toggleIcon}
            </IconButton>
          </SidebarIconAction>
        </Box>
      )}

      {isDesktopCollapsed ? (
        <SidebarIconAction title="Sign out">
          <Button
            fullWidth
            variant="outlined"
            color="error"
            onClick={() => signOut({ callbackUrl: "/admin/login" })}
            sx={{
              borderRadius: 2,
              minWidth: 0,
              px: 0,
              minHeight: 34,
            }}
          >
            <LogoutIcon />
          </Button>
        </SidebarIconAction>
      ) : (
        <Button
          fullWidth
          variant="outlined"
          color="error"
          startIcon={<LogoutIcon />}
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          sx={{
            borderRadius: 2,
            minWidth: 0,
            minHeight: { xs: 44, lg: 38 },
          }}
        >
          Sign Out
        </Button>
      )}
    </Box>
  )
}

function SidebarNav({
  currentRole,
  isCompactNav,
  mobileNavOpen,
  navSections,
  pathname,
  profileEmail,
  setMobileNavOpen,
  sidebarCollapsed,
  setSidebarCollapsed,
}: {
  currentRole: keyof typeof ADMIN_ROLE_LABELS
  isCompactNav: boolean
  mobileNavOpen: boolean
  navSections: SidebarNavSection[]
  pathname: string
  profileEmail: string
  setMobileNavOpen: React.Dispatch<React.SetStateAction<boolean>>
  sidebarCollapsed: boolean
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>
}) {
  const theme = useTheme()
  const activeDrawerWidth = sidebarCollapsed ? collapsedDrawerWidth : expandedDrawerWidth

  const isDesktopCollapsed = sidebarCollapsed && !isCompactNav

  const drawer = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        overflowY: isDesktopCollapsed ? "hidden" : "auto",
      }}
    >
      <SidebarHeader
        currentRole={currentRole}
        isCompactNav={isCompactNav}
        setMobileNavOpen={setMobileNavOpen}
        setSidebarCollapsed={setSidebarCollapsed}
        sidebarCollapsed={sidebarCollapsed}
      />

      <Divider sx={{ mb: 1 }} />

      <SidebarLinks
        isCompactNav={isCompactNav}
        navSections={navSections}
        pathname={pathname}
        setMobileNavOpen={setMobileNavOpen}
        sidebarCollapsed={sidebarCollapsed}
      />

      <SidebarFooter
        isCompactNav={isCompactNav}
        profileEmail={profileEmail}
        sidebarCollapsed={sidebarCollapsed}
      />
    </Box>
  )

  return (
    <Box component="nav" sx={{ width: { lg: activeDrawerWidth }, flexShrink: { lg: 0 } }}>
      <Drawer
        variant="temporary"
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: "block", lg: "none" },
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: { xs: "min(82vw, 300px)", sm: "min(78vw, 284px)" },
            maxWidth: 300,
            borderRight: "1px solid rgba(0,0,0,0.08)",
            borderTopRightRadius: { xs: 14, sm: 18 },
            borderBottomRightRadius: { xs: 14, sm: 18 },
            overflow: "hidden",
          },
        }}
      >
        {drawer}
      </Drawer>

      <Drawer
        variant="permanent"
        sx={{
          display: { xs: "none", lg: "block" },
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: activeDrawerWidth,
            borderRight: "1px solid rgba(0,0,0,0.08)",
            transition: theme.transitions.create("width", {
              duration: theme.transitions.duration.shorter,
            }),
          },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  )
}

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const theme = useTheme()
  const isCompactNav = useMediaQuery(theme.breakpoints.down("lg"))
  const { data: session } = useSession()
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = React.useState(false)
  const currentRole = normalizeAdminRole(session?.user?.role)
  const profileEmail = session?.user?.email?.trim() || "No email on this account"

  const navSections = React.useMemo(
    () =>
      ADMIN_NAV_SECTIONS.map((section) => ({
        title: section,
        items: ADMIN_NAV_ITEMS.filter((item) => {
          if (item.section !== section) {
            return false
          }

          if (!hasRequiredRole(currentRole, item.minimumRole)) {
            return false
          }

          if (item.href === "/admin/password-reset") {
            return canAccessPasswordReset(session?.user?.email)
          }

          return true
        }).map((item) => ({
          ...item,
          icon: getNavIcon(item.href),
        })),
      })).filter((section) => section.items.length > 0),
    [currentRole, session?.user?.email]
  )
  const navItems = React.useMemo(
    () => navSections.flatMap((section) => section.items),
    [navSections]
  )
  const currentPageLabel =
    navItems.find((item) => pathname.startsWith(item.href))?.text ??
    (pathname.startsWith("/admin/unauthorized") ? "Access denied" : "Admin")

  React.useEffect(() => {
    if (isCompactNav) {
      setMobileNavOpen(false)
    }
  }, [isCompactNav, pathname])

  React.useEffect(() => {
    const storedValue = globalThis.window.localStorage.getItem("admin-sidebar-collapsed")
    if (storedValue === "1") {
      setSidebarCollapsed(true)
    }
  }, [])

  React.useEffect(() => {
    globalThis.window.localStorage.setItem("admin-sidebar-collapsed", sidebarCollapsed ? "1" : "0")
  }, [sidebarCollapsed])

  // Auth Layout (Centered)
  if (
    pathname === "/admin/login" ||
    pathname === "/admin/signup" ||
    pathname === "/admin/forgot-password" ||
    pathname === "/admin/reset-password"
  ) {
    return (
      <Box
        sx={{
          minHeight: "100dvh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 1.25, sm: 2, md: 3 },
          bgcolor: "background.default",
          backgroundImage:
            theme.palette.mode === "light"
              ? "linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)"
              : "none",
        }}
      >
        {children}
      </Box>
    )
  }

  return (
    <Box sx={{ display: "flex", minHeight: "100dvh", bgcolor: "background.default" }}>
      <CssBaseline />

      <SidebarNav
        currentRole={currentRole}
        isCompactNav={isCompactNav}
        mobileNavOpen={mobileNavOpen}
        navSections={navSections}
        pathname={pathname}
        profileEmail={profileEmail}
        setMobileNavOpen={setMobileNavOpen}
        sidebarCollapsed={sidebarCollapsed}
        setSidebarCollapsed={setSidebarCollapsed}
      />

      <Box
        sx={{
          flexGrow: 1,
          minWidth: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <AppBar
          position="sticky"
          color="transparent"
          elevation={0}
          sx={{
            display: { xs: "block", lg: "none" },
            borderBottom: "1px solid",
            borderColor: "divider",
            bgcolor: "rgba(255,255,255,0.82)",
            backdropFilter: "blur(18px)",
            color: "text.primary",
          }}
        >
          <Toolbar
            sx={{
              minHeight: { xs: 56, sm: 64 },
              px: { xs: 1, sm: 2 },
              gap: 0.75,
            }}
          >
            <IconButton
              edge="start"
              onClick={() => setMobileNavOpen(true)}
              color="inherit"
              aria-label="Open navigation menu"
              sx={{ mr: 0.25 }}
            >
              <MenuIcon />
            </IconButton>
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                variant="subtitle1"
                fontWeight={800}
                noWrap
                sx={{ fontSize: { xs: "0.9rem", sm: "1rem" } }}
              >
                {currentPageLabel}
              </Typography>
              <Typography
                variant="body2"
                color="text.secondary"
                noWrap
                sx={{ fontSize: { xs: "0.72rem", sm: "0.8rem" } }}
              >
                {profileEmail}
              </Typography>
            </Box>
            <Chip
              size="small"
              color="primary"
              label={ADMIN_ROLE_LABELS[currentRole]}
              sx={{ fontSize: { xs: "0.65rem", sm: "0.75rem" } }}
            />
          </Toolbar>
        </AppBar>

        {/* Main Content Area */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: { xs: 1, sm: 1.5, md: 2.25, lg: 4 },
            width: "100%",
            minHeight: "100dvh",
            bgcolor: "background.default",
            overflowX: "hidden",
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeRegistry>
        <AdminLayoutContent>{children}</AdminLayoutContent>
        <Toaster richColors position="top-right" closeButton visibleToasts={3} />
      </ThemeRegistry>
    </SessionProvider>
  )
}
