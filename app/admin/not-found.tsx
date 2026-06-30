import { Box, Button, Typography } from "@mui/material"

export default function AdminNotFound() {
  return (
    <Box
      sx={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        px: 3,
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: "3rem", sm: "4rem" },
          fontWeight: 900,
          lineHeight: 1,
          color: "grey.300",
        }}
      >
        404
      </Typography>
      <Typography
        variant="h6"
        fontWeight={700}
        sx={{ fontSize: { xs: "1rem", sm: "1.25rem" }, textAlign: "center" }}
      >
        Admin page not found
      </Typography>
      <Typography
        color="text.secondary"
        sx={{ textAlign: "center", maxWidth: 360, fontSize: { xs: "0.85rem", sm: "0.95rem" } }}
      >
        This page does not exist. Check the URL or go back to the dashboard.
      </Typography>
      <Button
        variant="contained"
        href="/admin/dashboard"
        sx={{ mt: 0.5, px: 3, py: 1, bgcolor: "grey.900", "&:hover": { bgcolor: "grey.800" } }}
      >
        Back to dashboard
      </Button>
    </Box>
  )
}
