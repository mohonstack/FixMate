"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  CalendarDays,
  ClipboardList,
  Eye,
  Loader2,
  RefreshCw,
  XCircle,
} from "lucide-react"

import { api, ApiError } from "@/lib/api"
import { canCancel, canPay, formatDate, formatMoney, type BookingDoc } from "@/lib/booking"
import { PaymentBadge, StatusBadge } from "@/components/status-badge"

/** Customer home: every repair request the signed-in customer has sent. */
export default function CustomerBookingsPage() {
  const router = useRouter()
  const [bookings, setBookings] = React.useState<BookingDoc[] | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [cancelling, setCancelling] = React.useState<string | null>(null)

  const load = React.useCallback(() => {
    setError(null)
    setBookings(null)
    api<{ bookings: BookingDoc[] }>("/api/bookings?scope=customer")
      .then((res) => setBookings(res.bookings ?? []))
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(load, [load])

  async function handleCancel(booking: BookingDoc) {
    const confirmed = window.confirm(
      `Cancel the request for “${booking.serviceTitle}”? This cannot be undone.`,
    )
    if (!confirmed) return

    setCancelling(booking._id)
    try {
      await api(`/api/bookings/${booking._id}/status`, {
        method: "PATCH",
        body: { status: "cancelled" },
      })
      load()
    } catch (err) {
      window.alert(err instanceof ApiError ? err.message : "Could not cancel this request.")
    } finally {
      setCancelling(null)
    }
  }

  /* ---------------- summary ---------------- */
  const summary = bookings
    ? {
        total: bookings.length,
        active: bookings.filter((b) =>
          ["requested", "accepted", "in-progress"].includes(b.status),
        ).length,
        completed: bookings.filter((b) => b.status === "completed").length,
        paid: bookings.filter((b) => b.paymentStatus === "paid").length,
      }
    : null

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            My Repair Requests
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track every job from request to payment.
          </p>
        </div>
        <button
          type="button"
          onClick={load}
          className="btn-outline !px-3.5 !py-2 text-sm"
          aria-label="Refresh list"
        >
          <RefreshCw className={'size-4 ' + (bookings === null ? "animate-spin" : "")} />
          Refresh
        </button>
      </header>

      {/* Summary */}
      {summary ? (
        <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Total requests", value: summary.total },
            { label: "Active jobs", value: summary.active },
            { label: "Completed", value: summary.completed },
            { label: "Paid", value: summary.paid },
          ].map((item) => (
            <div key={item.label} className="card px-4 py-3">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                {item.label}
              </dt>
              <dd className="mt-1 text-2xl font-extrabold text-slate-900">{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {/* States */}
      <div className="mt-6">
        {error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertTriangle className="size-8 text-rose-400" />
            <p className="font-semibold text-slate-800">Could not load your requests</p>
            <p className="max-w-md text-sm text-slate-500">{error}</p>
            <button type="button" onClick={load} className="btn-primary mt-1">
              Try again
            </button>
          </div>
        ) : bookings === null ? (
          <div className="space-y-4" aria-hidden>
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="card animate-pulse p-5">
                <div className="h-5 w-1/3 rounded bg-slate-100" />
                <div className="mt-3 h-4 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : bookings.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <ClipboardList className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">No repair requests yet</p>
            <p className="max-w-md text-sm text-slate-500">
              Browse the catalog, open a service and send your first request — you will be able to
              track each stage right here.
            </p>
            <Link href="/services" className="btn-primary mt-2">
              Find a repair service
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {bookings.map((booking) => (
              <li key={booking._id} className="card p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  {/* Thumb */}
                  <div className="h-20 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-32">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={booking.serviceImage}
                      alt={booking.serviceTitle}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* Info */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/dashboard/job/${booking._id}`}
                        className="font-bold text-slate-900 hover:text-blue-700"
                      >
                        {booking.serviceTitle}
                      </Link>
                      <StatusBadge status={booking.status} />
                      <PaymentBadge paid={booking.paymentStatus === "paid"} />
                    </div>

                    <p className="mt-1.5 text-sm text-slate-600">
                      Technician: <strong>{booking.technicianName}</strong>
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <CalendarDays className="size-3.5" />
                        Preferred: {formatDate(booking.preferredDate)}
                      </span>
                      <span>Requested {formatDate(booking.createdAt)}</span>
                      {booking.status === "completed" && booking.finalAmount ? (
                        <span className="font-semibold text-slate-700">
                          Final: {formatMoney(booking.finalAmount)}
                        </span>
                      ) : (
                        <span>Est. {formatMoney(booking.basePrice)}</span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-stretch">
                    {canPay(booking) ? (
                      <Link
                        href={`/dashboard/job/${booking._id}`}
                        className="btn-primary !px-4 !py-2 text-sm"
                      >
                        Pay {formatMoney(booking.finalAmount ?? booking.basePrice)}
                      </Link>
                    ) : null}
                    <Link
                      href={`/dashboard/job/${booking._id}`}
                      className="btn-outline !px-4 !py-2 text-sm"
                    >
                      <Eye className="size-4" />
                      Details
                    </Link>
                    {canCancel(booking) ? (
                      <button
                        type="button"
                        onClick={() => handleCancel(booking)}
                        disabled={cancelling === booking._id}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
                      >
                        {cancelling === booking._id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : (
                          <XCircle className="size-4" />
                        )}
                        Cancel
                      </button>
                    ) : null}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
