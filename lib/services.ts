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

/** Pill styles for a listing's moderation state. */
export const APPROVAL_META: Record<ApprovalStatus, { label: string; className: string }> = {
  approved: { label: "Approved", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  pending: { label: "Pending review", className: "bg-amber-50 text-amber-700 ring-amber-200" },
  rejected: { label: "Rejected", className: "bg-rose-50 text-rose-700 ring-rose-200" },
}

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
