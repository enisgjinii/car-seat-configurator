import type { CheckoutData, CheckoutVehicleInfo } from "@/lib/checkout-data"

export type VehicleInfo = CheckoutVehicleInfo
export type ItemDetails = CheckoutData

export { SEAT_SELECTION_LABELS as seatSelectionLabels } from "@/lib/seat-selection"

export const formatMaterialName = (id: string) => {
  return id
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}
