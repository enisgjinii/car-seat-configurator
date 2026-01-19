"use client"

import AirlineSeatReclineExtraIcon from "@mui/icons-material/AirlineSeatReclineExtra"
import CloseIcon from "@mui/icons-material/Close"
import DirectionsCarIcon from "@mui/icons-material/DirectionsCar"
import EventSeatIcon from "@mui/icons-material/EventSeat"
import {
  Box,
  Card,
  CardActionArea,
  Dialog,
  DialogContent,
  DialogTitle,
  Grow,
  IconButton,
  Typography,
} from "@mui/material"
import * as React from "react"

interface SeatConfigDialogProps {
  open: boolean
  onClose: () => void
  onSelect: (configId: string) => void
}

const SEAT_CONFIGS = [
  {
    id: "standard",
    label: "Standard (2 Seats)",
    description: "Driver + Passenger",
    icon: <EventSeatIcon sx={{ fontSize: 40 }} />,
  },
  {
    id: "double_cab",
    label: "Double Cab (5 Seats)",
    description: "Front + Rear Bench",
    icon: <AirlineSeatReclineExtraIcon sx={{ fontSize: 40 }} />,
  },
  {
    id: "split_bench",
    label: "Split Bench",
    description: "40/20/40 Split",
    icon: <DirectionsCarIcon sx={{ fontSize: 40 }} />,
  },
]

export function SeatConfigDialog({ open, onClose, onSelect }: SeatConfigDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      TransitionComponent={Grow}
      PaperProps={{
        sx: { borderRadius: 3, p: 1 },
      }}
    >
      <DialogTitle
        sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", pb: 1 }}
      >
        <Typography variant="h5" component="div" fontWeight={700}>
          Select Seat Configuration
        </Typography>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Please select the seat layout that matches your vehicle.
        </Typography>

        <Box
          sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 3 }}
        >
          {SEAT_CONFIGS.map((config) => (
            <Card
              key={config.id}
              variant="outlined"
              sx={{
                transition: "transform 0.2s, box-shadow 0.2s",
                "&:hover": {
                  transform: "translateY(-4px)",
                  boxShadow: 4,
                  borderColor: "primary.main",
                },
              }}
            >
              <CardActionArea
                onClick={() => onSelect(config.id)}
                sx={{
                  p: 4,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  textAlign: "center",
                  height: "100%",
                }}
              >
                <Box
                  sx={{
                    mb: 2,
                    p: 2,
                    bgcolor: "primary.light",
                    color: "primary.contrastText",
                    borderRadius: "50%",
                  }}
                >
                  {config.icon}
                </Box>
                <Typography variant="h6" fontWeight={600} gutterBottom>
                  {config.label}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {config.description}
                </Typography>
              </CardActionArea>
            </Card>
          ))}
        </Box>
      </DialogContent>
    </Dialog>
  )
}
