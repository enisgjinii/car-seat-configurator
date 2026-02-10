"use client"

import DownloadIcon from "@mui/icons-material/Download"
import RefreshIcon from "@mui/icons-material/Refresh"
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart"
import { Box, Button, Divider, Typography } from "@mui/material"
import { useRouter } from "next/navigation"

interface ActionSidebarProps {
  totalPrice: number
}

export function ActionSidebar({ totalPrice }: ActionSidebarProps) {
  const router = useRouter()

  return (
    <Box
      sx={{
        height: "100%",
        bgcolor: "black",
        color: "white",
        display: "flex",
        flexDirection: "column",
        borderLeft: "1px solid #333",
      }}
    >
      {/* Logo Area */}
      <Box sx={{ p: 4, display: "flex", justifyContent: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo.jpg" alt="Logo" style={{ maxHeight: 60, maxWidth: "100%" }} />
      </Box>

      <Box sx={{ p: 2, display: "flex", flexDirection: "column", gap: 2, flex: 1 }}>
        <Button
          fullWidth
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={() => router.push("/")}
          sx={{
            bgcolor: "#fbc02d", // Yellow
            color: "black",
            fontWeight: 800,
            py: 1.5,
            fontSize: "1rem",
            "&:hover": { bgcolor: "#f9a825" },
          }}
        >
          NEW DESIGN
        </Button>

        <Button
          fullWidth
          variant="contained"
          startIcon={<DownloadIcon />}
          sx={{
            bgcolor: "#0288d1", // Blue
            color: "white",
            fontWeight: 700,
            py: 1.5,
            fontSize: "0.9rem",
            "&:hover": { bgcolor: "#0277bd" },
          }}
        >
          SAVE DESIGN
        </Button>

        <Box sx={{ mt: "auto", pt: 4 }}>
          <Box
            sx={{
              bgcolor: "#2e7d32", // Green
              p: 2,
              borderRadius: 1,
              textAlign: "center",
              cursor: "pointer",
              transition: "transform 0.2s",
              "&:hover": { transform: "scale(1.02)", bgcolor: "#1b5e20" },
            }}
          >
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5, opacity: 0.9 }}>
              BUY NOW
            </Typography>
            <Divider sx={{ bgcolor: "rgba(255,255,255,0.2)", my: 1 }} />
            <Typography variant="h4" fontWeight={800}>
              ${totalPrice.toLocaleString()}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              USD / Full Set
            </Typography>
            <Box sx={{ mt: 1, display: "flex", justifyContent: "center" }}>
              <ShoppingCartIcon fontSize="small" />
            </Box>
          </Box>
        </Box>
      </Box>

      <Box sx={{ p: 2, textAlign: "center" }}>
        <Typography variant="caption" sx={{ color: "grey.700" }}>
          Secure SSL Checkout
        </Typography>
      </Box>
    </Box>
  )
}
