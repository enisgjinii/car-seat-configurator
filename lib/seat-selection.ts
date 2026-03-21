export const SEAT_SELECTION_COUNTS = {
  driver_only: 1,
  driver_passenger: 2,
  full_4: 4,
  full_5: 5,
  full_7: 7,
  full_8: 8,
} as const

export type SeatSelection = keyof typeof SEAT_SELECTION_COUNTS

export const SEAT_SELECTION_LABELS: Record<SeatSelection, string> = {
  driver_only: "Driver Only",
  driver_passenger: "Driver + Passenger",
  full_4: "Full Set (4 Seats)",
  full_5: "Full Set (5 Seats)",
  full_7: "Full Set (7 Seats)",
  full_8: "Full Set (8 Seats)",
}

export const SEAT_SELECTION_PRICES: Record<SeatSelection, number> = {
  driver_only: 250,
  driver_passenger: 500,
  full_4: 800,
  full_5: 850,
  full_7: 1150,
  full_8: 1450,
}

export function isSeatSelection(value: unknown): value is SeatSelection {
  return typeof value === "string" && value in SEAT_SELECTION_COUNTS
}

export function getSeatCountForSelection(selection: SeatSelection): number {
  return SEAT_SELECTION_COUNTS[selection]
}

export function getFullSeatSelectionForCapacity(seatCapacity: number): SeatSelection {
  if (seatCapacity >= 8) return "full_8"
  if (seatCapacity >= 7) return "full_7"
  if (seatCapacity === 4) return "full_4"
  if (seatCapacity <= 2) return "driver_passenger"
  return "full_5"
}

export function normalizeSeatCapacity(value: unknown): number {
  const numeric = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(numeric)) return 5
  const rounded = Math.round(numeric)
  if (rounded >= 8) return 8
  if (rounded >= 7) return 7
  if (rounded === 4) return 4
  if (rounded <= 2) return 2
  return 5
}
