"use client"

import { Box } from "@mui/material"
import {
  forwardRef,
  memo,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react"

export type SnapPoint = "peek" | "half" | "full"

interface MobileBottomSheetProps {
  children: ReactNode
  peekContent?: ReactNode
  peekHeight?: number
  halfHeight?: string
  fullHeight?: string
  defaultSnap?: SnapPoint
  open?: boolean
  onSnapChange?: (snap: SnapPoint) => void
  onDismiss?: () => void
  /** When true, dims background proportionally */
  showBackdrop?: boolean
}

export interface MobileBottomSheetRef {
  snapTo: (snap: SnapPoint) => void
  currentSnap: () => SnapPoint
}

const VELOCITY_THRESHOLD = 0.4
const MIN_DRAG_DISTANCE = 10

const SNAP_UP: Partial<Record<SnapPoint, [SnapPoint, SnapPoint]>> = {
  peek: ["half", "full"],
  half: ["full", "full"],
}
const SNAP_DOWN: Partial<Record<SnapPoint, [SnapPoint, SnapPoint]>> = {
  full: ["half", "peek"],
  half: ["peek", "peek"],
}

function resolveNextSnap(current: SnapPoint, goingUp: boolean, fastFlick: boolean): SnapPoint {
  const map = goingUp ? SNAP_UP : SNAP_DOWN
  const pair = map[current]
  const idx = fastFlick ? 1 : 0
  return pair ? pair[idx] : current
}

function getSnapHeight(snap: SnapPoint, peekHeight: number, halfH: string, fullH: string): string {
  switch (snap) {
    case "peek": {
      return `${peekHeight}px`
    }
    case "half": {
      return halfH
    }
    case "full": {
      return fullH
    }
  }
}

export const MobileBottomSheet = memo(
  forwardRef<MobileBottomSheetRef, MobileBottomSheetProps>(
    (
      {
        children,
        peekContent,
        peekHeight = 64,
        halfHeight = "48dvh",
        fullHeight = "84dvh",
        defaultSnap = "peek",
        open = true,
        onSnapChange,
        onDismiss,
        showBackdrop = true,
      },
      ref
    ) => {
      const [snap, setSnap] = useState<SnapPoint>(defaultSnap)
      const [dragging, setDragging] = useState(false)
      const [dragOffset, setDragOffset] = useState(0)
      const sheetRef = useRef<HTMLDivElement>(null)
      const dragStartY = useRef(0)
      const dragStartTime = useRef(0)
      const lastY = useRef(0)
      const sheetHeightAtStart = useRef(0)

      useImperativeHandle(ref, () => ({
        snapTo: (s: SnapPoint) => {
          setSnap(s)
          onSnapChange?.(s)
        },
        currentSnap: () => snap,
      }))

      // Sync default snap when open changes
      useEffect(() => {
        if (open) {
          const t = setTimeout(() => setSnap(defaultSnap), 0)
          return () => clearTimeout(t)
        }
      }, [open, defaultSnap])

      const handleSnapChange = useCallback(
        (newSnap: SnapPoint) => {
          setSnap(newSnap)
          setDragOffset(0)
          onSnapChange?.(newSnap)
        },
        [onSnapChange]
      )

      const handleTouchStart = useCallback((e: React.TouchEvent) => {
        const touch = e.touches[0]
        dragStartY.current = touch.clientY
        lastY.current = touch.clientY
        dragStartTime.current = Date.now()
        sheetHeightAtStart.current = sheetRef.current?.offsetHeight ?? 0
        setDragging(true)
      }, [])

      const handleTouchMove = useCallback(
        (e: React.TouchEvent) => {
          if (!dragging) return
          const touch = e.touches[0]
          const delta = dragStartY.current - touch.clientY
          lastY.current = touch.clientY
          setDragOffset(delta)
        },
        [dragging]
      )

      const handleTouchEnd = useCallback(() => {
        if (!dragging) return
        setDragging(false)

        const elapsed = (Date.now() - dragStartTime.current) / 1000
        const velocity = dragOffset / (elapsed * 1000)

        if (Math.abs(dragOffset) < MIN_DRAG_DISTANCE) {
          setDragOffset(0)
          return
        }

        const newSnap = resolveNextSnap(
          snap,
          dragOffset > 0,
          Math.abs(velocity) > VELOCITY_THRESHOLD
        )
        setDragOffset(0)
        handleSnapChange(newSnap)
      }, [dragging, dragOffset, snap, handleSnapChange])

      const handlePeekTap = useCallback(() => {
        if (snap === "peek") {
          handleSnapChange("half")
        }
      }, [snap, handleSnapChange])

      const handleBackdropClick = useCallback(() => {
        if (snap !== "peek") {
          handleSnapChange("peek")
        }
      }, [snap, handleSnapChange])

      if (!open) return null

      const targetHeight = getSnapHeight(snap, peekHeight, halfHeight, fullHeight)
      const nonPeekOpacity = snap === "half" ? 0.2 : 0.4
      const backdropOpacity = snap === "peek" ? 0 : nonPeekOpacity

      return (
        <>
          {/* Backdrop */}
          {showBackdrop && snap !== "peek" && (
            <Box
              onClick={handleBackdropClick}
              sx={{
                position: "fixed",
                inset: 0,
                bgcolor: "rgba(0,0,0)",
                opacity: dragging ? 0.15 : backdropOpacity,
                transition: dragging ? "none" : "opacity 0.35s cubic-bezier(0.32, 0.72, 0, 1)",
                zIndex: 1199,
                willChange: "opacity",
              }}
            />
          )}

          {/* Sheet */}
          <Box
            ref={sheetRef}
            sx={{
              position: "fixed",
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 1200,
              height: targetHeight,
              maxHeight: fullHeight,
              transform: dragging ? `translateY(${-dragOffset}px)` : "translateY(0)",
              transition: dragging
                ? "none"
                : "height 0.42s cubic-bezier(0.32, 0.72, 0, 1), transform 0.42s cubic-bezier(0.32, 0.72, 0, 1)",
              willChange: "height, transform",
              borderRadius: "20px 20px 0 0",
              bgcolor: "background.paper",
              boxShadow: "0 -8px 40px rgba(0,0,0,0.18)",
              display: "flex",
              flexDirection: "column",
              overflow: "hidden",
              touchAction: "none",
            }}
          >
            {/* Drag handle */}
            <Box
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              onClick={handlePeekTap}
              sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                pt: 1,
                pb: 0.75,
                cursor: "grab",
                flexShrink: 0,
                userSelect: "none",
                WebkitUserSelect: "none",
                "&:active": { cursor: "grabbing" },
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 4,
                  borderRadius: 2,
                  bgcolor: "grey.300",
                  mb: 0.5,
                  transition: "width 0.2s ease",
                  ...(dragging && { width: 48, bgcolor: "grey.400" }),
                }}
              />
            </Box>

            {/* Peek content — visible in all states */}
            {peekContent && (
              <Box
                onClick={handlePeekTap}
                sx={{
                  flexShrink: 0,
                  px: 2,
                  pb: snap === "peek" ? 1 : 0.5,
                  cursor: snap === "peek" ? "pointer" : "default",
                }}
              >
                {peekContent}
              </Box>
            )}

            {/* Scrollable content — only visible when expanded */}
            <Box
              sx={{
                flex: 1,
                overflow: snap === "peek" ? "hidden" : "auto",
                opacity: snap === "peek" ? 0 : 1,
                transition: "opacity 0.3s ease",
                WebkitOverflowScrolling: "touch",
                overscrollBehavior: "contain",
              }}
            >
              {children}
            </Box>
          </Box>
        </>
      )
    }
  )
)

MobileBottomSheet.displayName = "MobileBottomSheet"
