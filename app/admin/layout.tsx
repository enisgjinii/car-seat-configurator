"use client"

import {
  Brightness4 as Brightness4Icon,
  Brightness7 as Brightness7Icon,
  CalendarToday as YearIcon,
  Category as CategoryIcon,
  Dashboard as DashboardIcon,
  DirectionsCar as ModelIcon,
  Logout as LogoutIcon,
  Settings as SettingsIcon,
} from "@mui/icons-material"
// MUI Imports
import {
  Box,
  Button,
  CircularProgress,
  CssBaseline,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useTheme,
} from "@mui/material"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useSession } from "next-auth/react"
import { SessionProvider } from "next-auth/react"
import * as React from "react"

import ThemeRegistry, { ColorModeContext } from "@/components/ThemeRegistry/ThemeRegistry"

const drawerWidth = 260

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const { status } = useSession()
  const router = useRouter()
  const pathname = usePathname()
  const theme = useTheme()
  const colorMode = React.useContext(ColorModeContext)

  React.useEffect(() => {
    if (
      status === "unauthenticated" &&
      pathname !== "/admin/login" &&
      pathname !== "/admin/signup"
    ) {
      router.push("/admin/login")
    }
  }, [status, pathname, router])

  // Loading State
  if (status === "loading") {
    return (
      <Box
        sx={{ display: "flex", height: "100vh", alignItems: "center", justifyContent: "center" }}
      >
        <CircularProgress />
      </Box>
    )
  }

  // Allow rendering if on login/signup page, otherwise ensure authenticated
  if (status === "unauthenticated" && pathname !== "/admin/login" && pathname !== "/admin/signup") {
    return null
  }

  // Login/Signup Layout (Centered)
  if (pathname === "/admin/login" || pathname === "/admin/signup") {
    return (
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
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

  // Sidebar Component
  const drawer = (
    <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {/* Sidebar Header */}
      <Box sx={{ p: 3, display: "flex", alignItems: "center", gap: 2 }}>
        <Box
          component="img"
          src="/logo.jpg"
          alt="Logo"
          sx={{ height: 40, width: "auto", borderRadius: 1, bgcolor: "background.paper" }}
        />
        <Box>
          <Typography variant="h6" fontWeight="bold" sx={{ lineHeight: 1 }}>
            Admin Panel
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Configurator
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* Navigation Links */}
      <List sx={{ px: 2 }}>
        {[
          { text: "Dashboard", icon: <DashboardIcon />, href: "/admin/dashboard" },
          { text: "Brands", icon: <CategoryIcon />, href: "/admin/brands" },
          { text: "Models", icon: <ModelIcon />, href: "/admin/models" },
          { text: "Years", icon: <YearIcon />, href: "/admin/years" },
          { text: "Settings", icon: <SettingsIcon />, href: "/admin/settings" },
        ].map((item) => (
          <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
            <ListItemButton
              component={Link}
              href={item.href}
              selected={pathname.startsWith(item.href)}
              sx={{
                borderRadius: 2,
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
                sx={{ minWidth: 40, color: pathname.startsWith(item.href) ? "inherit" : undefined }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: "medium" }} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>

      {/* Footer Actions (Theme Toggle & Logout) */}
      <Box sx={{ mt: "auto", p: 2 }}>
        <Divider sx={{ mb: 2 }} />

        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            mb: 1,
            px: 1,
          }}
        >
          <Typography variant="body2" color="text.secondary" fontWeight="medium">
            {theme.palette.mode === "dark" ? "Dark Mode" : "Light Mode"}
          </Typography>
          <IconButton onClick={colorMode.toggleColorMode} color="inherit" size="small">
            {theme.palette.mode === "dark" ? <Brightness7Icon /> : <Brightness4Icon />}
          </IconButton>
        </Box>

        <Button
          fullWidth
          variant="outlined"
          color="error"
          startIcon={<LogoutIcon />}
          component={Link}
          href="/api/auth/signout"
          sx={{ borderRadius: 2 }}
        >
          Sign Out
        </Button>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: "flex" }}>
      <CssBaseline />

      {/* Permanent Drawer (Sidebar) */}
      <Box component="nav" sx={{ width: { sm: 0, md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", md: "block" },
            "& .MuiDrawer-paper": {
              boxSizing: "border-box",
              width: drawerWidth,
              borderRight: "1px solid rgba(0,0,0,0.08)",
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      {/* Main Content Area */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 4,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          minHeight: "100vh",
          bgcolor: "background.default",
        }}
      >
        {children}
      </Box>
    </Box>
  )
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ThemeRegistry>
        <AdminLayoutContent>{children}</AdminLayoutContent>
      </ThemeRegistry>
    </SessionProvider>
  )
}
