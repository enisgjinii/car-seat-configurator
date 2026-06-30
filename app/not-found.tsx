import { Box, Button, Typography } from "@mui/material"

export default function NotFound() {
  return (
    <Box
      sx={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 2,
        px: 3,
        bgcolor: "background.default",
      }}
    >
      <Typography
        sx={{
          fontSize: { xs: "4rem", sm: "6rem" },
          fontWeight: 900,
          lineHeight: 1,
          color: "grey.300",
        }}
      >
        404
      </Typography>
      <Typography
        variant="h5"
        fontWeight={700}
        sx={{ fontSize: { xs: "1.1rem", sm: "1.5rem" }, textAlign: "center" }}
      >
        Page not found
      </Typography>
      <Typography
        color="text.secondary"
        sx={{ textAlign: "center", maxWidth: 380, fontSize: { xs: "0.875rem", sm: "1rem" } }}
      >
        The page you are looking for does not exist or has been moved.
      </Typography>
      <Button
        variant="contained"
        href="/"
        sx={{ mt: 1, px: 3, py: 1, bgcolor: "grey.900", "&:hover": { bgcolor: "grey.800" } }}
      >
        Back to home
      </Button>
    </Box>
  )
}
