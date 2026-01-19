"use client"

import {
  BrokenImage as BrokenImageIcon,
  Image as ImageIcon,
  Search as SearchIcon,
} from "@mui/icons-material"
import {
  Box,
  Button,
  IconButton,
  InputAdornment,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material"
import * as React from "react"

interface ImageUrlInputProps {
  value: string
  onChange: (value: string) => void
  label?: string
  searchQuery?: string // Query to pre-fill Google Images search
}

export default function ImageUrlInput({
  value,
  onChange,
  label = "Image URL",
  searchQuery = "",
}: ImageUrlInputProps) {
  const [isValid, setIsValid] = React.useState(true)

  const handleSearch = () => {
    const query = encodeURIComponent(searchQuery + " logo transparent background")
    window.open(`https://www.google.com/search?tbm=isch&q=${query}`, "_blank")
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "flex", gap: 1 }}>
        <TextField
          label={label}
          fullWidth
          value={value}
          onChange={(e) => {
            onChange(e.target.value)
            setIsValid(true) // Reset validity on change
          }}
          error={!isValid && value !== ""}
          helperText={!isValid && value !== "" ? "Image failed to load" : "Paste an image URL"}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Tooltip title="Search on Google Images">
                  <IconButton onClick={handleSearch} disabled={!searchQuery}>
                    <SearchIcon />
                  </IconButton>
                </Tooltip>
              </InputAdornment>
            ),
          }}
        />
      </Box>

      {/* Preview Area */}
      {value && (
        <Box
          sx={{
            width: "100%",
            height: 150,
            border: "1px dashed",
            borderColor: "divider",
            borderRadius: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "background.default",
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt="Preview"
            style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }}
            onError={() => setIsValid(false)}
            onLoad={() => setIsValid(true)}
          />
          {!isValid && (
            <Box
              sx={{
                position: "absolute",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                color: "error.main",
              }}
            >
              <BrokenImageIcon />
              <Typography variant="caption">Invalid Image</Typography>
            </Box>
          )}
        </Box>
      )}
    </Box>
  )
}
