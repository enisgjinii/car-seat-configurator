"use client"

import ContentCopyIcon from "@mui/icons-material/ContentCopy"
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from "@mui/material"

interface CopyDialogProps {
  open: boolean
  onClose: (copyToAll: boolean) => void
  designTab?: string
}

export function CopyDialog({ open, onClose, designTab = "current" }: CopyDialogProps) {
  // Format seat label
  const getSeatLabel = (seat: string) => {
    if (seat === "driver") return "driver"
    if (seat === "passenger") return "passenger"
    if (seat === "rear") return "rear"
    return seat
  }

  const seatLabel = getSeatLabel(designTab)
  const pluralSuffix = designTab === "rear" ? "seats" : "seat"

  return (
    <Dialog open={open} onClose={() => onClose(false)} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <ContentCopyIcon color="primary" />
          <Typography variant="h6">Copy to all seats?</Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          You are editing the{" "}
          <strong>
            {seatLabel} {pluralSuffix}
          </strong>
          . Would you like to apply this color to all seats?
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={() => onClose(false)} color="inherit">
          This Seat Only
        </Button>
        <Button onClick={() => onClose(true)} variant="contained">
          Copy to All
        </Button>
      </DialogActions>
    </Dialog>
  )
}
