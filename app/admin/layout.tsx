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
  Texture as TextureIcon,
} from "@mui/icons-material"
// MUI Imports
import {
  Box,
  Button,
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
import { usePathname } from "next/navigation"
import { SessionProvider, signOut, useSession } from "next-auth/react"
import * as React from "react"
import { Toaster } from "sonner"

import ThemeRegistry, { ColorModeContext } from "@/components/ThemeRegistry/ThemeRegistry"
import {
  ADMIN_NAV_ITEMS,
  ADMIN_ROLE_LABELS,
  hasRequiredRole,
  normalizeAdminRole,
} from "@/lib/admin-rbac"

const drawerWidth = 260

function getNavIcon(href: string) {
  switch (href) {
    case "/admin/dashboard": {
      return <DashboardIcon />
    }
    case "/admin/brands": {
      return <CategoryIcon />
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
    default: {
      return <SettingsIcon />
    }
  }
}

function AdminLayoutContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const theme = useTheme()
  const colorMode = React.useContext(ColorModeContext)
  const { data: session } = useSession()
  const currentRole = normalizeAdminRole(session?.user?.role)
  const profileEmail = session?.user?.email?.trim() || "No email on this account"

  const navItems = React.useMemo(
    () =>
      ADMIN_NAV_ITEMS.filter((item) => hasRequiredRole(currentRole, item.minimumRole)).map(
        (item) => ({
          ...item,
          icon: getNavIcon(item.href),
        })
      ),
    [currentRole]
  )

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
          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
            Configurator
          </Typography>
          <Typography variant="caption" color="primary.main" fontWeight={700}>
            {ADMIN_ROLE_LABELS[currentRole]}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 2 }} />

      {/* Navigation Links */}
      <List sx={{ px: 2 }}>
        {navItems.map((item) => (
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
            mb: 2,
            px: 1.5,
            py: 1.25,
            borderRadius: 2.5,
            border: "1px solid",
            borderColor: "divider",
            bgcolor: "background.paper",
          }}
        >
          <Typography variant="caption" color="text.secondary" sx={{ display: "block" }}>
            Signed in as
          </Typography>
          <Typography
            variant="body2"
            fontWeight={600}
            sx={{
              mt: 0.5,
              wordBreak: "break-word",
            }}
          >
            {profileEmail}
          </Typography>
        </Box>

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
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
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
        <Toaster richColors position="top-right" closeButton />
      </ThemeRegistry>
    </SessionProvider>
  )
}
