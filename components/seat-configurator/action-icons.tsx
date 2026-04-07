"use client"

import BookmarkAddedIcon from "@mui/icons-material/BookmarkAdded"
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder"
import FolderOpenIcon from "@mui/icons-material/FolderOpen"
import ViewInArIcon from "@mui/icons-material/ViewInAr"
import { Box, IconButton, Tooltip } from "@mui/material"
import { memo, useState } from "react"

interface ActionIconsProps {
  onViewAR?: () => void
  onSavePreset?: () => void
  onViewPresets?: () => void
}

const iconBtnSx = {
  width: { xs: 34, sm: 38, md: 52 },
  height: { xs: 34, sm: 38, md: 52 },
  borderRadius: { xs: 2, md: 3 },
  bgcolor: "rgba(255,255,255,0.92)",
  color: "text.secondary",
  boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
  backdropFilter: "blur(8px)",
  border: "1.5px solid rgba(0,0,0,0.06)",
  transition: "all 0.15s ease",
  "& svg": { fontSize: { xs: 16, sm: 18, md: 24 } },
  "&:hover": { transform: "scale(1.08)", color: "black", bgcolor: "rgba(255,255,255,0.98)" },
  "&:active": { transform: "scale(0.94)" },
} as const

export const ActionIcons = memo(function ActionIcons({
  onViewAR,
  onSavePreset,
  onViewPresets,
}: ActionIconsProps) {
  const [saved, setSaved] = useState(false)

  const handleSave = () => {
    if (!onSavePreset) return
    onSavePreset()
    setSaved(true)
    setTimeout(() => setSaved(false), 2200)
  }

  return (
    <>
      {onViewAR && (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.3 }}>
          <Tooltip title="View in AR" placement="left" arrow>
            <IconButton onClick={onViewAR} size="small" sx={iconBtnSx}>
              <ViewInArIcon />
            </IconButton>
          </Tooltip>
        </Box>
      )}

      {onSavePreset && (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.3 }}>
          <Tooltip title={saved ? "Saved!" : "Save preset"} placement="left" arrow>
            <IconButton
              onClick={handleSave}
              size="small"
              sx={{
                ...iconBtnSx,
                bgcolor: saved ? "rgba(76,175,80,0.12)" : "rgba(255,255,255,0.92)",
                color: saved ? "success.main" : "text.secondary",
                borderColor: saved ? "rgba(76,175,80,0.3)" : "rgba(0,0,0,0.06)",
              }}
            >
              {saved ? <BookmarkAddedIcon /> : <BookmarkBorderIcon />}
            </IconButton>
          </Tooltip>
        </Box>
      )}

      {onViewPresets && (
        <Box sx={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 0.3 }}>
          <Tooltip title="Saved presets" placement="left" arrow>
            <IconButton onClick={onViewPresets} size="small" sx={iconBtnSx}>
              <FolderOpenIcon />
            </IconButton>
          </Tooltip>
        </Box>
      )}
    </>
  )
})
