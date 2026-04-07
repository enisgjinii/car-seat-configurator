"use client"

import { createTheme } from "@mui/material/styles"

export const getTheme = (mode: "light" | "dark") =>
  createTheme({
    palette: {
      mode,
      ...(mode === "light"
        ? {
            primary: {
              main: "#000000",
              contrastText: "#ffffff",
            },
            secondary: {
              main: "#64748b",
              contrastText: "#ffffff",
            },
            background: {
              default: "#f1f5f9",
              paper: "#ffffff",
            },
            text: {
              primary: "#0f172a",
              secondary: "#64748b",
            },
            divider: "rgba(15,23,42,0.08)",
            action: {
              hover: "rgba(15,23,42,0.04)",
              selected: "rgba(0,0,0,0.06)",
            },
          }
        : {
            primary: {
              main: "#ffffff",
              contrastText: "#000000",
            },
            secondary: {
              main: "#94a3b8",
              contrastText: "#ffffff",
            },
            background: {
              default: "#0d1117",
              paper: "#161b22",
            },
            text: {
              primary: "#f1f5f9",
              secondary: "#94a3b8",
            },
            divider: "rgba(241,245,249,0.08)",
            action: {
              hover: "rgba(241,245,249,0.05)",
              selected: "rgba(255,255,255,0.08)",
            },
          }),
    },
    shape: {
      borderRadius: 10,
    },
    typography: {
      fontFamily: '"Geist", "Segoe UI", "Helvetica Neue", Arial, sans-serif',
      h4: { fontWeight: 800 },
      h5: { fontWeight: 700 },
      h6: { fontWeight: 700 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: {
            scrollbarWidth: "thin",
            scrollbarColor: mode === "dark" ? "#334155 transparent" : "#cbd5e1 transparent",
            "&::-webkit-scrollbar": { width: 6 },
            "&::-webkit-scrollbar-track": { background: "transparent" },
            "&::-webkit-scrollbar-thumb": {
              background: mode === "dark" ? "#334155" : "#cbd5e1",
              borderRadius: 99,
            },
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: "none",
            borderRadius: 8,
            fontWeight: 600,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 14,
            boxShadow:
              mode === "light"
                ? "0 1px 3px rgba(15,23,42,0.07), 0 1px 2px rgba(15,23,42,0.04)"
                : "0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)",
            backgroundImage: "none",
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            borderRadius: 8,
            fontWeight: 600,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: { backgroundImage: "none" },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backgroundImage: "none",
            background: mode === "dark" ? "#161b22" : "#ffffff",
          },
        },
      },
      MuiListItemButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            "&.Mui-selected": {
              backgroundColor: mode === "dark" ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.08)",
              "&:hover": {
                backgroundColor: mode === "dark" ? "rgba(255,255,255,0.14)" : "rgba(0,0,0,0.12)",
              },
            },
          },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            "& .MuiOutlinedInput-root": { borderRadius: 10 },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: { backgroundImage: "none" },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: mode === "dark" ? "rgba(241,245,249,0.08)" : "rgba(15,23,42,0.08)",
          },
        },
      },
    },
  })
