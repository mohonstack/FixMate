import { PAYMENT_META, STATUS_META, type BookingStatus } from "@/lib/booking"
import { APPROVAL_META, type ApprovalStatus } from "@/lib/services"
import { cn } from "@/lib/utils"

/** Compact colored pill for job status or payment state. */
export function StatusBadge({
  status,
  className,
}: {
  status: BookingStatus
  className?: string
}) {
  const meta = STATUS_META[status] ?? STATUS_META.requested
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  )
}

export function PaymentBadge({
  paid,
  className,
}: {
  paid: boolean
  className?: string
}) {
  const meta = paid ? PAYMENT_META.paid : PAYMENT_META.unpaid
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  )
}

/** Moderation pill for a service listing (pending / approved / rejected). */
export function ApprovalStatusBadge({
  status,
  className,
}: {
  status: ApprovalStatus
  className?: string
}) {
  const meta = APPROVAL_META[status] ?? APPROVAL_META.pending
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  )
}
