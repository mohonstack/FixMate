"use client"

import * as React from "react"
import {
  AlertTriangle,
  CheckCircle2,
  PackageCheck,
  RefreshCw,
  XCircle,
} from "lucide-react"

import { api, ApiError } from "@/lib/api"
import { cn } from "@/lib/utils"
import { formatDate, formatMoney } from "@/lib/booking"
import { ApprovalStatusBadge } from "@/components/status-badge"

type AdminServiceDoc = {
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
  approvalStatus: "pending" | "approved" | "rejected"
  isAvailable: boolean
  createdAt: string
}

type Tab = "pending" | "approved" | "rejected" | "all"

const TABS: { key: Tab; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
]

/** Admin: approve or reject technician service listings. */
export default function AdminServicesPage() {
  const [services, setServices] = React.useState<AdminServiceDoc[] | null>(null)
  const [counts, setCounts] = React.useState<Record<Tab, number> | null>(null)
  const [tab, setTab] = React.useState<Tab>("pending")
  const [error, setError] = React.useState<string | null>(null)
  const [busyId, setBusyId] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null)

  const load = React.useCallback((status: Tab) => {
    setError(null)
    setServices(null)
    api<{ services: AdminServiceDoc[]; counts: Record<Tab, number> }>(
      `/api/services/all?status=${status}`,
    )
      .then((res) => {
        setServices(res.services ?? [])
        if (res.counts) setCounts(res.counts)
      })
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(() => load(tab), [tab, load])

  async function moderate(service: AdminServiceDoc, status: "approved" | "rejected") {
    if (
      status === "rejected" &&
      !window.confirm(`Reject “${service.title}”? The technician can edit and resubmit it.`)
    ) {
      return
    }
    setBusyId(service._id)
    setNotice(null)
    try {
      const res = await api<{ message: string }>(`/api/services/${service._id}/moderation`, {
        method: "PATCH",
        body: { status },
      })
      setNotice({ kind: "ok", text: res.message || `Service ${status}.` })
      load(tab)
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof ApiError ? err.message : "Moderation action failed.",
      })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Service Approval
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Approve listings to publish them in the catalog; rejected ones can be edited and
            resubmitted.
          </p>
        </div>
        <button
          type="button"
          onClick={() => load(tab)}
          className="btn-outline !px-3.5 !py-2 text-sm"
        >
          <RefreshCw className={"size-4 " + (services === null ? "animate-spin" : "")} />
          Refresh
        </button>
      </header>

      {notice ? (
        <div
          role="status"
          className={
            "mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm " +
            (notice.kind === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700")
          }
        >
          {notice.kind === "ok" ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          )}
          {notice.text}
        </div>
      ) : null}

      {/* Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key)}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold transition-colors",
              tab === item.key
                ? "bg-blue-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
            )}
          >
            {item.label}
            {counts ? ` (${counts[item.key]})` : ""}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertTriangle className="size-8 text-rose-400" />
            <p className="font-semibold text-slate-800">Could not load services</p>
            <p className="max-w-md text-sm text-slate-500">{error}</p>
            <button type="button" onClick={() => load(tab)} className="btn-primary mt-1">
              Try again
            </button>
          </div>
        ) : services === null ? (
          <div className="space-y-4" aria-hidden>
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="card animate-pulse p-5">
                <div className="h-5 w-1/3 rounded bg-slate-100" />
                <div className="mt-3 h-4 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <PackageCheck className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">
              {tab === "pending" ? "Approval queue is empty" : `No ${tab} services`}
            </p>
            <p className="max-w-md text-sm text-slate-500">
              {tab === "pending"
                ? "Every listing has been reviewed. New submissions from technicians will appear here."
                : "Nothing matches this filter right now."}
            </p>
          </div>
        ) : (
          <ul className="space-y-4">
            {services.map((service) => (
              <li key={service._id} className="card p-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-36">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={service.image}
                      alt={service.title}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-slate-900">{service.title}</span>
                      <ApprovalStatusBadge status={service.approvalStatus} />
                      {!service.isAvailable ? (
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500 ring-1 ring-inset ring-slate-200">
                          Switched off
                        </span>
                      ) : null}
                    </div>

                    <p className="mt-1.5 text-sm text-slate-600">
                      by <span className="font-semibold">{service.technicianName}</span> ·{" "}
                      {service.technicianEmail}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {service.category} · {service.serviceMode} · {service.serviceArea}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">
                        {formatMoney(service.basePrice)} base
                      </span>
                      <span>{service.estimatedDuration}</span>
                      <span>Submitted {formatDate(service.createdAt)}</span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-500">
                      {service.description}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex shrink-0 flex-col gap-2 sm:w-44">
                    {service.approvalStatus !== "approved" ? (
                      <button
                        type="button"
                        onClick={() => moderate(service, "approved")}
                        disabled={busyId === service._id}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {busyId === service._id ? (
                          <RefreshCw className="size-4 animate-spin" />
                        ) : (
                          <CheckCircle2 className="size-4" />
                        )}
                        Approve
                      </button>
                    ) : null}
                    {service.approvalStatus !== "rejected" ? (
                      <button
                        type="button"
                        onClick={() => moderate(service, "rejected")}
                        disabled={busyId === service._id}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
                      >
                        {busyId === service._id ? (
                          <RefreshCw className="size-4 animate-spin" />
                        ) : (
                          <XCircle className="size-4" />
                        )}
                        Reject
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
