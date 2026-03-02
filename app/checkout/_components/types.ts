import type { CheckoutData, CheckoutVehicleInfo } from "@/lib/checkout-data"

export type VehicleInfo = CheckoutVehicleInfo
export type ItemDetails = CheckoutData

export const seatSelectionLabels: Record<string, string> = {
  driver_only: "Driver Only",
  driver_passenger: "Driver + Passenger",
  full_5: "Full Set (5 Seats)",
  full_7: "Full Set (7 Seats)",
}

export const formatMaterialName = (id: string) => {
  return id
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}
