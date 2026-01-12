"use client"

import { ChevronLeft, Check } from "lucide-react"
import type { SeatPart } from "./seat-configurator"

interface SeatPreviewProps {
  partColors: {
    center: string
    side: string
    thread: string
  }
  activePart: SeatPart
}

export function SeatPreview({ partColors, activePart }: SeatPreviewProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center relative p-8">
      {/* Seat SVG Illustration */}
      <div className="relative w-full max-w-lg aspect-square flex items-center justify-center">
        <svg viewBox="0 0 400 500" className="w-full h-full max-w-md" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Headrest */}
          <path
            d="M140 30 Q140 10 200 10 Q260 10 260 30 L260 80 Q260 100 200 100 Q140 100 140 80 Z"
            fill={partColors.center}
            stroke={partColors.thread}
            strokeWidth="2"
          />
          <path
            d="M155 40 L155 70 M175 40 L175 70 M195 40 L195 70 M215 40 L215 70 M235 40 L235 70"
            stroke={partColors.thread}
            strokeWidth="1"
            opacity="0.5"
          />

          {/* Backrest */}
          <path
            d="M120 100 L120 280 Q120 320 160 320 L240 320 Q280 320 280 280 L280 100 Q280 90 200 90 Q120 90 120 100"
            fill={partColors.side}
            stroke={partColors.thread}
            strokeWidth="2"
          />

          {/* Backrest Center Panel */}
          <path
            d="M145 110 L145 290 Q145 305 200 305 Q255 305 255 290 L255 110 Q255 100 200 100 Q145 100 145 110"
            fill={partColors.center}
            stroke={partColors.thread}
            strokeWidth="1.5"
          />

          {/* Backrest horizontal lines */}
          <path
            d="M155 130 L245 130 M155 155 L245 155 M155 180 L245 180 M155 205 L245 205 M155 230 L245 230 M155 255 L245 255"
            stroke={partColors.thread}
            strokeWidth="1"
            opacity="0.4"
          />

          {/* Seat Cushion */}
          <path
            d="M100 340 L100 420 Q100 450 150 460 L250 460 Q300 450 300 420 L300 340 Q300 320 200 320 Q100 320 100 340"
            fill={partColors.side}
            stroke={partColors.thread}
            strokeWidth="2"
          />

          {/* Seat Cushion Center */}
          <path
            d="M130 350 L130 420 Q130 440 200 440 Q270 440 270 420 L270 350 Q270 335 200 335 Q130 335 130 350"
            fill={partColors.center}
            stroke={partColors.thread}
            strokeWidth="1.5"
          />

          {/* Cushion horizontal lines */}
          <path
            d="M145 365 L255 365 M145 385 L255 385 M145 405 L255 405"
            stroke={partColors.thread}
            strokeWidth="1"
            opacity="0.4"
          />

          {/* Side Bolster Left */}
          <path
            d="M80 320 Q60 360 70 420 L100 420 L100 340 Q100 320 80 320"
            fill="#1a1a1a"
            stroke={partColors.thread}
            strokeWidth="1"
          />

          {/* Side Bolster Right */}
          <path
            d="M320 320 Q340 360 330 420 L300 420 L300 340 Q300 320 320 320"
            fill="#1a1a1a"
            stroke={partColors.thread}
            strokeWidth="1"
          />

          {/* Lever */}
          <rect x="85" y="380" width="15" height="40" rx="3" fill="#dc2626" />
          <rect x="75" y="420" width="35" height="15" rx="3" fill="#1a1a1a" />
        </svg>
      </div>

      {/* Navigation Controls */}
      <div className="absolute bottom-8 right-8 flex gap-4">
        <button className="w-12 h-12 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center hover:border-primary hover:text-primary transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button className="w-12 h-12 rounded-full border-2 border-muted-foreground/30 flex items-center justify-center hover:border-primary hover:text-primary transition-colors">
          <Check className="w-6 h-6" />
        </button>
      </div>
    </div>
  )
}
