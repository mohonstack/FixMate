import { Check, XCircle } from "lucide-react"

import { cn } from "@/lib/utils"
import { type BookingDoc } from "@/lib/booking"

const STEPS = [
  { key: "requested", label: "Requested", note: "Customer sent the repair request" },
  { key: "accepted", label: "Accepted", note: "Technician accepted the job" },
  { key: "in-progress", label: "In Progress", note: "Work has started" },
  { key: "completed", label: "Completed", note: "Final amount set by the technician" },
  { key: "paid", label: "Paid", note: "Stripe payment recorded" },
] as const

/**
 * Vertical progress timeline for one booking.
 * Shows how far the job travelled and — for rejected/cancelled jobs —
 * where it stopped.
 */
export default function BookingTimeline({ booking }: { booking: BookingDoc }) {
  const isDead = booking.status === "rejected" || booking.status === "cancelled"

  // How many main-line steps are reached.
  const reached =
    booking.status === "requested"
      ? 1
      : booking.status === "accepted"
        ? 2
        : booking.status === "in-progress"
        ? 3
        : booking.status === "completed"
          ? 4
          : 4

  const paid = booking.paymentStatus === "paid"
  // Rejected/cancelled: only the first step is done, then a stop marker.
  const visibleCount = isDead ? 1 : paid ? 5 : reached

  return (
    <ol className="relative space-y-0">
      {STEPS.map((step, index) => {
        const position = index + 1
        const done = position <= visibleCount && !(isDead && position > 1)
        const active = !isDead && position === visibleCount && !(paid && position === 5)
        const isLast = index === STEPS.length - 1

        if (isDead && position > 1) return null

        return (
          <li key={step.key} className="relative flex gap-3 pb-6 last:pb-0">
            {/* Connector */}
            {!isLast ? (
              <span
                aria-hidden
                className={cn(
                  "absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-0.5",
                  position < visibleCount ? "bg-blue-600" : "bg-slate-200",
                )}
              />
            ) : null}

            {/* Marker */}
            <span
              aria-hidden
              className={cn(
                "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ring-4 ring-white",
                isDead && position === 1
                  ? "bg-rose-100 text-rose-600"
                  : done
                    ? "bg-blue-600 text-white"
                    : "border border-slate-200 bg-white text-slate-400",
                active && "ring-blue-100",
              )}
            >
              {isDead && position === 1 ? (
                <XCircle className="size-4" />
              ) : done ? (
                <Check className="size-4" />
              ) : (
                position
              )}
            </span>

            {/* Label */}
            <div className="pt-0.5">
              <p
                className={cn(
                  "text-sm font-bold",
                  done ? "text-slate-900" : "text-slate-400",
                  isDead && position === 1 && "text-rose-600",
                )}
              >
                {isDead && position === 1
                  ? booking.status === "rejected"
                    ? "Rejected by the technician"
                    : "Cancelled by you"
                  : step.label}
              </p>
              <p className="text-xs text-slate-500">
                {isDead && position === 1
                  ? "This job ended here and cannot be reopened."
                  : done
                    ? step.note
                    : "Pending"}
              </p>
            </div>

            {/* Money badge on the last step */}
            {!isLast && position === 4 && done ? (
              <span className="absolute right-0 top-1 hidden rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200 sm:block">
                {paid ? "Payment received" : "Awaiting payment"}
              </span>
            ) : null}
          </li>
        )
      })}
    </ol>
  )
}
