"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  ClipboardList,
  RefreshCw,
  Search,
} from "lucide-react"

import { api } from "@/lib/api"
import {
  formatDate,
  formatMoney,
  isActiveStatus,
  type BookingDoc,
} from "@/lib/booking"
import { PaymentBadge, StatusBadge } from "@/components/status-badge"

const STATUS_FILTERS = ["all", "requested", "accepted", "in-progress", "completed", "rejected", "cancelled"] as const
type StatusFilter = (typeof STATUS_FILTERS)[number]

/** Admin: every booking on the platform, read-only, with search + filters. */
export default function AdminBookingsPage() {
  const [bookings, setBookings] = React.useState<BookingDoc[] | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [query, setQuery] = React.useState("")
  const [status, setStatus] = React.useState<StatusFilter>("all")

  const load = React.useCallback(() => {
    setError(null)
    setBookings(null)
    api<{ bookings: BookingDoc[] }>("/api/bookings?scope=admin")
      .then((res) => setBookings(res.bookings ?? []))
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(load, [load])

  const visible = (bookings ?? []).filter((booking) => {
    if (status !== "all" && booking.status !== status) return false
    if (!query.trim()) return true
    const needle = query.trim().toLowerCase()
    return [booking.serviceTitle, booking.customerName, booking.customerEmail, booking.technicianName]
      .join(" ")
      .toLowerCase()
      .includes(needle)
  })

  const summary = bookings
    ? {
        total: bookings.length,
        active: bookings.filter((b) => isActiveStatus(b.status)).length,
        paid: bookings.filter((b) => b.paymentStatus === "paid").length,
        revenue: bookings
          .filter((b) => b.paymentStatus === "paid")
          .reduce((sum, b) => sum + (b.finalAmount ?? b.basePrice), 0),
      }
    : null

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">All Bookings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Platform-wide, read-only — status changes stay with the customer and technician of
            each job.
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline !px-3.5 !py-2 text-sm">
          <RefreshCw className={"size-4 " + (bookings === null ? "animate-spin" : "")} />
          Refresh
        </button>
      </header>

      {summary ? (
        <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Total bookings
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">{summary.total}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Still active
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-amber-600">{summary.active}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Paid jobs
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-emerald-600">{summary.paid}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Paid value
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">
              {formatMoney(summary.revenue)}
            </dd>
          </div>
        </dl>
      ) : null}

      {/* Search + status filter */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by service, customer email or technician…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as StatusFilter)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          {STATUS_FILTERS.map((value) => (
            <option key={value} value={value}>
              {value === "all" ? "All statuses" : value.replace("-", " ")}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5">
        {error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertTriangle className="size-8 text-rose-400" />
            <p className="font-semibold text-slate-800">Could not load bookings</p>
            <p className="max-w-md text-sm text-slate-500">{error}</p>
            <button type="button" onClick={load} className="btn-primary mt-1">
              Try again
            </button>
          </div>
        ) : bookings === null ? (
          <div className="space-y-4" aria-hidden>
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="card animate-pulse p-5">
                <div className="h-5 w-1/3 rounded bg-slate-100" />
                <div className="mt-3 h-4 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <ClipboardList className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">No bookings match</p>
            <p className="max-w-md text-sm text-slate-500">
              {bookings.length === 0
                ? "The platform has no repair requests yet."
                : "Try a different search term or status filter."}
            </p>
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Technician</th>
                  <th className="px-5 py-3">Requested</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Payment</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((booking) => (
                  <tr key={booking._id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{booking.serviceTitle}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{booking.category}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-700">{booking.customerName}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{booking.customerEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{booking.technicianName}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                      {formatDate(booking.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={booking.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <PaymentBadge paid={booking.paymentStatus === "paid"} />
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-slate-900">
                      {formatMoney(booking.finalAmount ?? booking.basePrice)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/dashboard/job/${booking._id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                      >
                        Open
                        <ArrowUpRight className="size-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {bookings && bookings.length > 0 ? (
        <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500">
          <CalendarClock className="size-3.5" />
          Showing {visible.length} of {bookings.length} bookings
        </p>
      ) : null}
    </div>
  )
}
