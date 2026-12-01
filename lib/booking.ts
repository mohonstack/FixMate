/** Shared booking types + status presentation (mirrors the API contract). */

export type BookingStatus =
  | "requested"
  | "accepted"
  | "rejected"
  | "in-progress"
  | "completed"
  | "cancelled"

export type BookingDoc = {
  _id: string
  serviceId: string
  serviceTitle: string
  serviceImage: string
  category: string
  basePrice: number
  technicianName: string
  technicianEmail: string
  customerName: string
  customerEmail: string
  customerPhone: string
  address: string
  preferredDate: string
  problemDescription: string
  status: BookingStatus
  finalAmount: number | null
  paymentStatus: "unpaid" | "paid"
  createdAt: string
  updatedAt?: string
}

export const STATUS_META: Record<BookingStatus, { label: string; className: string }> = {
  requested: { label: "Requested", className: "bg-slate-100 text-slate-700 ring-slate-200" },
  accepted: { label: "Accepted", className: "bg-blue-50 text-blue-700 ring-blue-200" },
  "in-progress": { label: "In Progress", className: "bg-amber-50 text-amber-700 ring-amber-200" },
  completed: { label: "Completed", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  rejected: { label: "Rejected", className: "bg-rose-50 text-rose-700 ring-rose-200" },
  cancelled: { label: "Cancelled", className: "bg-rose-50 text-rose-700 ring-rose-200" },
}

export const PAYMENT_META = {
  paid: { label: "Paid", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  unpaid: { label: "Unpaid", className: "bg-orange-50 text-orange-700 ring-orange-200" },
} as const

/** Customer may cancel only while the job is still 'requested'. */
export function canCancel(booking: BookingDoc): boolean {
  return booking.status === "requested"
}

/** Pay Now shows only on completed + unpaid jobs (spec rule). */
export function canPay(booking: BookingDoc): boolean {
  return booking.status === "completed" && booking.paymentStatus === "unpaid"
}

const TERMINAL: BookingStatus[] = ["rejected", "cancelled"]

export function isTerminal(booking: BookingDoc): boolean {
  return TERMINAL.includes(booking.status)
}

/** Human label for any status (falls back to the raw value). */
export function statusLabel(status: BookingStatus): string {
  return STATUS_META[status]?.label ?? status
}

/** requested + accepted + in-progress — the "still open" set. */
export function isActiveStatus(status: BookingStatus): boolean {
  return status === "requested" || status === "accepted" || status === "in-progress"
}

export function formatDate(value?: string | Date | null): string {
  if (!value) return "—"
  const date = typeof value === "string" ? new Date(value) : value
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

export function formatMoney(amount?: number | null): string {
  if (typeof amount !== "number" || Number.isNaN(amount)) return "—"
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount)
}
