"use client"

import LockIcon from "@mui/icons-material/Lock"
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

interface MemberLockDialogProps {
  open: boolean
  onClose: () => void
}

export function MemberLockDialog({ open, onClose }: MemberLockDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <LockIcon color="warning" />
          <Typography variant="h6">Members Only</Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          This feature requires a membership. Upgrade to unlock premium designs and individual seat
          customization.
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} color="inherit">
          Close
        </Button>
        <Button variant="contained" color="primary">
          Upgrade Now
        </Button>
      </DialogActions>
    </Dialog>
  )
}
