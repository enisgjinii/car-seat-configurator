"use client"

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline"
import IosShareIcon from "@mui/icons-material/IosShare"
import RestartAltIcon from "@mui/icons-material/RestartAlt"
import {
  Box,
  Button,
  Card,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from "@mui/material"
import { format } from "date-fns"

import type { SavedCheckoutDesign } from "@/lib/checkout-data"

interface SavedPresetsDialogProps {
  open: boolean
  presets: SavedCheckoutDesign[]
  onClose: () => void
  onRestore: (preset: SavedCheckoutDesign) => void
  onShare: (preset: SavedCheckoutDesign) => void
  onDelete: (presetId: string) => void
}

const PART_LABELS: Record<keyof SavedCheckoutDesign["data"]["partColors"], string> = {
  center: "Middle",
  side: "Side",
  thread: "Thread",
  head: "Headrest",
}

const SEAT_SELECTION_LABELS: Record<SavedCheckoutDesign["data"]["seatSelection"], string> = {
  driver_only: "Driver only",
  driver_passenger: "Driver + passenger",
  full_5: "Full set (5 seats)",
  full_7: "Full set (7 seats)",
}

function getSwatchBackground(value: string) {
  if (value.startsWith("#")) {
    return { backgroundColor: value }
  }

  if (
    value.startsWith("/") ||
    value.startsWith("data:image") ||
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return {
      backgroundColor: "#f3f0ea",
      backgroundImage: `url(${value})`,
      backgroundPosition: "center",
      backgroundSize: "cover",
    }
  }

  return { backgroundColor: "#d9d4cc" }
}

export function SavedPresetsDialog({
  open,
  presets,
  onClose,
  onRestore,
  onShare,
  onDelete,
}: SavedPresetsDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ pb: 1 }}>Saved Presets</DialogTitle>
      <DialogContent dividers sx={{ px: { xs: 2, sm: 3 }, py: 2.5 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>
          Save builds on this device, reopen them later, or copy a link to continue on another
          device.
        </Typography>

        {presets.length === 0 ? (
          <Box
            sx={{
              minHeight: 220,
              borderRadius: 3,
              border: "1px dashed",
              borderColor: "divider",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              px: 3,
              textAlign: "center",
            }}
          >
            <Box>
              <Typography variant="h6" fontWeight={600} sx={{ mb: 1 }}>
                No presets saved yet
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Save a configured seat to come back to it before placing an order.
              </Typography>
            </Box>
          </Box>
        ) : (
          <Stack spacing={1.5}>
            {presets.map((preset) => (
              <Card key={preset.id} variant="outlined" sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: { xs: "column", sm: "row" },
                      gap: 2,
                      alignItems: { xs: "stretch", sm: "center" },
                    }}
                  >
                    <Box
                      sx={{
                        display: "grid",
                        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                        gap: 0.75,
                        minWidth: { xs: "100%", sm: 132 },
                        width: { xs: "100%", sm: 132 },
                      }}
                    >
                      {Object.entries(preset.data.partColors).map(([part, value]) => (
                        <Box key={part} sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
                          <Box
                            sx={{
                              height: 42,
                              borderRadius: 1.5,
                              border: "1px solid",
                              borderColor: "divider",
                              ...getSwatchBackground(value),
                            }}
                          />
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ lineHeight: 1.2, textAlign: "center" }}
                          >
                            {PART_LABELS[part as keyof typeof PART_LABELS]}
                          </Typography>
                        </Box>
                      ))}
                    </Box>

                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="h6" fontWeight={600} sx={{ lineHeight: 1.2 }}>
                        {preset.data.vehicleInfo.brand} {preset.data.vehicleInfo.model}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.4 }}>
                        {preset.data.vehicleInfo.year} •{" "}
                        {SEAT_SELECTION_LABELS[preset.data.seatSelection]}
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 1, fontWeight: 600 }}>
                        ${preset.data.totalPrice.toLocaleString()}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ mt: 0.5, display: "block" }}
                      >
                        Saved {format(new Date(preset.savedAt), "MMM d, yyyy 'at' h:mm a")}
                      </Typography>
                    </Box>

                    <Stack
                      direction={{ xs: "row", sm: "column" }}
                      spacing={1}
                      sx={{ flexShrink: 0 }}
                    >
                      <Button
                        variant="contained"
                        startIcon={<RestartAltIcon />}
                        onClick={() => onRestore(preset)}
                        sx={{ textTransform: "none", whiteSpace: "nowrap" }}
                      >
                        Restore
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<IosShareIcon />}
                        onClick={() => onShare(preset)}
                        sx={{ textTransform: "none", whiteSpace: "nowrap" }}
                      >
                        Copy Link
                      </Button>
                      <IconButton
                        aria-label="Delete preset"
                        onClick={() => onDelete(preset.id)}
                        sx={{ alignSelf: { xs: "center", sm: "flex-end" } }}
                      >
                        <DeleteOutlineIcon />
                      </IconButton>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </DialogContent>
      <DialogActions sx={{ px: 3, py: 2 }}>
        <Button onClick={onClose} sx={{ textTransform: "none" }}>
          Close
        </Button>
      </DialogActions>
    </Dialog>
  )
}
