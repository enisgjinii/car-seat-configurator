"use client"

import { Box, Button, Typography } from "@mui/material"
import { useRouter } from "next/navigation"

interface ActionSidebarProps {
  totalPrice: number
}

export function ActionSidebar({ totalPrice }: ActionSidebarProps) {
  const router = useRouter()

  return (
    <Box sx={{ px: { xs: 3, md: 4 }, py: 3 }}>
      {/* Section label */}
      <Typography
        sx={{
          fontSize: "0.68rem",
          letterSpacing: "0.18em",
          color: "#1a1a1a",
          fontWeight: 700,
          textTransform: "uppercase",
          mb: 2.5,
        }}
      >
        Order Summary
      </Typography>

      {/* Price block */}
      <Box
        sx={{
          mb: 3,
          pb: 2.5,
          borderBottom: "1px solid #ebebeb",
        }}
      >
        <Typography
          sx={{
            fontSize: "0.68rem",
            letterSpacing: "0.12em",
            color: "#aaa",
            textTransform: "uppercase",
            mb: 0.75,
          }}
        >
          Total
        </Typography>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1 }}>
          <Typography
            sx={{
              fontSize: "2.6rem",
              fontWeight: 700,
              color: "#1a1a1a",
              lineHeight: 1,
              letterSpacing: "-0.02em",
            }}
          >
            ${totalPrice.toLocaleString()}
          </Typography>
          <Typography sx={{ fontSize: "0.75rem", color: "#aaa", letterSpacing: "0.08em" }}>
            USD
          </Typography>
        </Box>
        <Typography sx={{ fontSize: "0.72rem", color: "#aaa", mt: 0.5 }}>Full Set</Typography>
      </Box>

      {/* CTA */}
      <Button
        fullWidth
        onClick={() => {}}
        sx={{
          bgcolor: "#1a1a1a",
          color: "#fff",
          fontWeight: 800,
          fontSize: "0.8rem",
          letterSpacing: "0.14em",
          textTransform: "uppercase",
          borderRadius: "2px",
          py: 1.75,
          mb: 1.5,
          "&:hover": { bgcolor: "#333" },
        }}
      >
        Place Order
      </Button>

      {/* Secondary actions */}
      <Box sx={{ display: "flex", gap: 1.5 }}>
        <Button
          fullWidth
          onClick={() => {}}
          sx={{
            border: "1px solid #e8e7e3",
            color: "#999",
            fontWeight: 600,
            fontSize: "0.72rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            borderRadius: "2px",
            py: 1.25,
            "&:hover": { borderColor: "#bbb", color: "#555", bgcolor: "transparent" },
          }}
        >
          Save
        </Button>
        <Button
          fullWidth
          onClick={() => router.push("/")}
          sx={{
            border: "1px solid #e8e7e3",
            color: "#999",
            fontWeight: 600,
            fontSize: "0.72rem",
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            borderRadius: "2px",
            py: 1.25,
            "&:hover": { borderColor: "#bbb", color: "#555", bgcolor: "transparent" },
          }}
        >
          New Design
        </Button>
      </Box>
    </Box>
  )
}
