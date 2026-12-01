"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  Phone,
  RefreshCw,
} from "lucide-react"

import { api } from "@/lib/api"
import {
  formatMoney,
  isActiveStatus,
  statusLabel,
  type BookingDoc,
} from "@/lib/booking"
import { PaymentBadge, StatusBadge } from "@/components/status-badge"

type Tab = "all" | "new" | "active" | "completed"

const TABS: { key: Tab; label: string; match: (b: BookingDoc) => boolean }[] = [
  { key: "all", label: "All", match: () => true },
  { key: "new", label: "New requests", match: (b) => b.status === "requested" },
  {
    key: "active",
    label: "In progress",
    match: (b) => b.status === "accepted" || b.status === "in-progress",
  },
  { key: "completed", label: "Completed", match: (b) => b.status === "completed" },
]

/** Technician home: incoming repair requests and the active pipeline. */
export default function TechnicianJobsPage() {
  const [bookings, setBookings] = React.useState<BookingDoc[] | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [tab, setTab] = React.useState<Tab>("all")

  const load = React.useCallback(() => {
    setError(null)
    setBookings(null)
    api<{ bookings: BookingDoc[] }>("/api/bookings?scope=technician")
      .then((res) => setBookings(res.bookings ?? []))
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(load, [load])

  const summary = bookings
    ? {
        newRequests: bookings.filter((b) => b.status === "requested").length,
        active: bookings.filter(
          (b) => b.status === "accepted" || b.status === "in-progress",
        ).length,
        awaitingPayment: bookings.filter(
          (b) => b.status === "completed" && b.paymentStatus !== "paid",
        ).length,
        done: bookings.filter((b) => b.status === "completed").length,
      }
    : null

  const activeTab = TABS.find((t) => t.key === tab) ?? TABS[0]
  const visible = bookings ? bookings.filter(activeTab.match) : []

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Incoming Jobs
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Accept new requests, run the pipeline and complete jobs with a final amount.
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
              New requests
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">
              {summary.newRequests}
            </dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Active jobs
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">{summary.active}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Awaiting payment
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-amber-600">
              {summary.awaitingPayment}
            </dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Completed
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-emerald-600">{summary.done}</dd>
          </div>
        </dl>
      ) : null}

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={
              tab === item.key
                ? "rounded-full bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm"
                : "rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm font-semibold text-slate-600 transition-colors hover:bg-slate-50"
            }
          >
            {item.label}
            {bookings ? ` (${bookings.filter(item.match).length})` : ""}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertTriangle className="size-8 text-rose-400" />
            <p className="font-semibold text-slate-800">Could not load your jobs</p>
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
        ) : visible.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <ClipboardList className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">Nothing here yet</p>
            <p className="max-w-md text-sm text-slate-500">
              {tab === "new"
                ? "No new repair requests waiting on your decision."
                : "When customers request your services, their jobs show up here."}
            </p>
            <Link href="/dashboard/services" className="btn-primary mt-2">
              Manage my services
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {visible.map((booking) => (
              <li key={booking._id}>
                <Link
                  href={`/dashboard/job/${booking._id}`}
                  className="card group block p-5 transition-shadow hover:shadow-md"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900 group-hover:text-blue-700">
                          {booking.serviceTitle}
                        </span>
                        <StatusBadge status={booking.status} />
                        <PaymentBadge paid={booking.paymentStatus === "paid"} />
                      </div>
                      <p className="mt-1.5 text-sm text-slate-600">
                        {booking.customerName} requested this repair
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <CalendarDays className="size-3.5" />
                          {new Date(booking.preferredDate).toLocaleDateString()}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Phone className="size-3.5" />
                          {booking.customerPhone}
                        </span>
                        <span className="capitalize">
                          {statusLabel(booking.status)}
                          {isActiveStatus(booking.status) ? " · active" : ""}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-xs text-slate-400">Base price</p>
                        <p className="font-bold text-slate-900">
                          {formatMoney(booking.finalAmount ?? booking.basePrice)}
                          {booking.finalAmount != null ? (
                            <span className="ml-1 text-xs font-medium text-slate-400">
                              final
                            </span>
                          ) : null}
                        </p>
                      </div>
                      <ChevronRight className="size-5 text-slate-300 transition-colors group-hover:text-blue-500" />
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
