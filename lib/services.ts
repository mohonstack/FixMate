/** Shared service catalog types and constants (mirrors the server validators). */

export const CATEGORIES = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
] as const

export const SERVICE_MODES = ["Home Visit", "Shop Drop-off"] as const

export type ApprovalStatus = "pending" | "approved" | "rejected"

export type ServiceDoc = {
  _id: string
  title: string
  category: string
  description: string
  image: string
  basePrice: number
  estimatedDuration: string
  serviceMode: string
  serviceArea: string
  technicianName: string
  technicianEmail: string
  approvalStatus: ApprovalStatus
  isAvailable: boolean
  ratingAvg?: number
  ratingCount?: number
  createdAt: string
  updatedAt?: string
}

/** Values as typed in the form (strings until submitted). */
export type ServiceValues = {
  title: string
  category: string
  description: string
  image: string
  basePrice: string
  estimatedDuration: string
  serviceMode: string
  serviceArea: string
}

export const EMPTY_SERVICE_VALUES: ServiceValues = {
  title: "",
  category: CATEGORIES[0],
  description: "",
  image: "",
  basePrice: "",
  estimatedDuration: "",
  serviceMode: SERVICE_MODES[0],
  serviceArea: "",
}
