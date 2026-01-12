"use client"

import { cn } from "@/lib/utils"
import type { SeatPart } from "./seat-configurator"

interface PartSelectorProps {
  activePart: SeatPart
  setActivePart: (part: SeatPart) => void
  partColors: {
    center: string
    side: string
    thread: string
  }
  onColorChange: (part: SeatPart, color: string) => void
}

const colorOptions = [
  { id: "white", color: "#ffffff", name: "Beyaz" },
  { id: "cream", color: "#f5f5dc", name: "Krem" },
  { id: "beige", color: "#d4c4a8", name: "Bej" },
  { id: "gray", color: "#808080", name: "Gri" },
  { id: "black", color: "#1a1a1a", name: "Siyah" },
  { id: "brown", color: "#8b4513", name: "Kahve" },
  { id: "red", color: "#8b0000", name: "Kırmızı" },
  { id: "blue", color: "#1e3a5f", name: "Mavi" },
]

const parts: { id: SeatPart; label: string }[] = [
  { id: "center", label: "Orta Kısım" },
  { id: "side", label: "Yan Kısım" },
  { id: "thread", label: "İplik Kısım" },
]

export function PartSelector({ activePart, setActivePart, partColors, onColorChange }: PartSelectorProps) {
  return (
    <div className="w-64 bg-card border-l border-border flex flex-col">
      {/* Part Selection Tabs */}
      <div className="flex justify-center gap-2 p-4 border-b border-border">
        {parts.map((part) => (
          <button
            key={part.id}
            onClick={() => setActivePart(part.id)}
            className={cn(
              "flex flex-col items-center gap-2 p-3 rounded-lg transition-all",
              activePart === part.id ? "bg-primary/10 border border-primary" : "hover:bg-muted",
            )}
          >
            <SeatIcon part={part.id} isActive={activePart === part.id} color={partColors[part.id]} />
            <span
              className={cn(
                "text-xs font-medium",
                activePart === part.id ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {part.label}
            </span>
          </button>
        ))}
      </div>

      {/* Seat Part Preview Thumbnails */}
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {parts.map((part) => (
          <button
            key={part.id}
            onClick={() => setActivePart(part.id)}
            className={cn(
              "w-full p-4 rounded-lg border transition-all flex items-center justify-center",
              activePart === part.id ? "border-primary bg-primary/5" : "border-border hover:border-muted-foreground/50",
            )}
          >
            <SeatThumbnail part={part.id} color={partColors[part.id]} isActive={activePart === part.id} />
          </button>
        ))}
      </div>

      {/* Color Picker */}
      <div className="p-4 border-t border-border">
        <h3 className="text-sm font-medium mb-3 text-foreground">Renk Seçimi</h3>
        <div className="grid grid-cols-4 gap-2">
          {colorOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => onColorChange(activePart, option.color)}
              className={cn(
                "w-10 h-10 rounded-full border-2 transition-all hover:scale-110",
                partColors[activePart] === option.color
                  ? "border-primary ring-2 ring-primary ring-offset-2"
                  : "border-border",
              )}
              style={{ backgroundColor: option.color }}
              title={option.name}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function SeatIcon({ part, isActive, color }: { part: SeatPart; isActive: boolean; color: string }) {
  const strokeColor = isActive ? "currentColor" : "#999"

  return (
    <svg width="32" height="40" viewBox="0 0 32 40" fill="none">
      {/* Simplified seat icon */}
      <path
        d="M8 8 L8 24 Q8 28 16 28 Q24 28 24 24 L24 8 Q24 4 16 4 Q8 4 8 8"
        fill={part === "center" ? color : "#e5e5e5"}
        stroke={part === "thread" ? color : strokeColor}
        strokeWidth="1.5"
      />
      <path
        d="M6 28 L6 36 Q6 38 16 38 Q26 38 26 36 L26 28"
        fill={part === "side" ? color : "#e5e5e5"}
        stroke={part === "thread" ? color : strokeColor}
        strokeWidth="1.5"
      />
    </svg>
  )
}

function SeatThumbnail({ part, color, isActive }: { part: SeatPart; color: string; isActive: boolean }) {
  const strokeColor = isActive ? "#666" : "#999"
  const highlightColor = color
  const normalColor = "#e5e5e5"

  return (
    <svg width="80" height="100" viewBox="0 0 80 100" fill="none">
      {/* Headrest */}
      <path
        d="M28 6 Q28 2 40 2 Q52 2 52 6 L52 16 Q52 20 40 20 Q28 20 28 16 Z"
        fill={part === "center" ? highlightColor : normalColor}
        stroke={part === "thread" ? highlightColor : strokeColor}
        strokeWidth="1"
      />

      {/* Backrest */}
      <path
        d="M24 20 L24 56 Q24 64 40 64 Q56 64 56 56 L56 20"
        fill={part === "side" ? highlightColor : normalColor}
        stroke={part === "thread" ? highlightColor : strokeColor}
        strokeWidth="1"
      />

      {/* Backrest Center */}
      <path
        d="M29 22 L29 54 Q29 60 40 60 Q51 60 51 54 L51 22 Q51 20 40 20 Q29 20 29 22"
        fill={part === "center" ? highlightColor : normalColor}
        stroke={part === "thread" ? highlightColor : strokeColor}
        strokeWidth="0.75"
      />

      {/* Seat Cushion */}
      <path
        d="M20 68 L20 84 Q20 92 40 92 Q60 92 60 84 L60 68 Q60 64 40 64 Q20 64 20 68"
        fill={part === "side" ? highlightColor : normalColor}
        stroke={part === "thread" ? highlightColor : strokeColor}
        strokeWidth="1"
      />

      {/* Seat Cushion Center */}
      <path
        d="M26 70 L26 82 Q26 88 40 88 Q54 88 54 82 L54 70 Q54 67 40 67 Q26 67 26 70"
        fill={part === "center" ? highlightColor : normalColor}
        stroke={part === "thread" ? highlightColor : strokeColor}
        strokeWidth="0.75"
      />
    </svg>
  )
}
