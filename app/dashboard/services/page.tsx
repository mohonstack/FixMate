"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Loader2,
  Pencil,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Trash2,
  Wrench,
} from "lucide-react"

import { api, ApiError } from "@/lib/api"
import { cn } from "@/lib/utils"
import { formatDate, formatMoney } from "@/lib/booking"

type ServiceDoc = {
  _id: string
  title: string
  category: string
  image: string
  basePrice: number
  estimatedDuration: string
  serviceMode: string
  serviceArea: string
  approvalStatus: "pending" | "approved" | "rejected"
  isAvailable: boolean
  createdAt: string
}

const APPROVAL_META = {
  approved: { label: "Approved", className: "bg-emerald-50 text-emerald-700 ring-emerald-200" },
  pending: { label: "Pending review", className: "bg-amber-50 text-amber-700 ring-amber-200" },
  rejected: { label: "Rejected", className: "bg-rose-50 text-rose-700 ring-rose-200" },
} as const

/** Technician home: their own listings + moderation state. */
export default function TechnicianServicesPage() {
  const router = useRouter()
  const [services, setServices] = React.useState<ServiceDoc[] | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [busyId, setBusyId] = React.useState<string | null>(null)

  const load = React.useCallback(() => {
    setError(null)
    setServices(null)
    api<{ services: ServiceDoc[] }>("/api/services/mine")
      .then((res) => setServices(res.services ?? []))
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(load, [load])

  async function handleToggle(service: ServiceDoc) {
    setBusyId(service._id)
    try {
      await api(`/api/services/${service._id}/availability`, {
        method: "PATCH",
        body: { isAvailable: !service.isAvailable },
      })
      load()
    } catch (err) {
      window.alert(err instanceof ApiError ? err.message : "Could not update availability.")
    } finally {
      setBusyId(null)
    }
  }

  async function handleDelete(service: ServiceDoc) {
    const confirmed = window.confirm(
      `Delete “${service.title}”? Existing bookings keep their records, but this listing disappears.`,
    )
    if (!confirmed) return

    setBusyId(service._id)
    try {
      await api(`/api/services/${service._id}`, { method: "DELETE" })
      load()
    } catch (err) {
      window.alert(err instanceof ApiError ? err.message : "Could not delete this service.")
    } finally {
      setBusyId(null)
    }
  }

  const summary = services
    ? {
        total: services.length,
        approved: services.filter((s) => s.approvalStatus === "approved").length,
        pending: services.filter((s) => s.approvalStatus === "pending").length,
        unavailable: services.filter((s) => !s.isAvailable).length,
      }
    : null

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">My Services</h1>
          <p className="mt-1 text-sm text-slate-600">
            Listings are public only while they are approved and switched on.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={load} className="btn-outline !px-3.5 !py-2 text-sm">
            <RefreshCw className={"size-4 " + (services === null ? "animate-spin" : "")} />
            Refresh
          </button>
          <Link href="/dashboard/services/new" className="btn-primary !px-4 !py-2 text-sm">
            <PlusCircle className="size-4" />
            Add service
          </Link>
        </div>
      </header>

      {summary ? (
        <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Total listings", value: summary.total },
            { label: "Approved", value: summary.approved },
            { label: "Pending review", value: summary.pending },
            { label: "Switched off", value: summary.unavailable },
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

      <div className="mt-6">
        {error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertTriangle className="size-8 text-rose-400" />
            <p className="font-semibold text-slate-800">Could not load your services</p>
            <p className="max-w-md text-sm text-slate-500">{error}</p>
            <button type="button" onClick={load} className="btn-primary mt-1">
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
            <Wrench className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">No services yet</p>
            <p className="max-w-md text-sm text-slate-500">
              Create your first listing — title, photo, price, duration and area. An admin reviews
              it before it appears in the public catalog.
            </p>
            <Link href="/dashboard/services/new" className="btn-primary mt-2">
              Create your first service
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {services.map((service) => {
              const approval = APPROVAL_META[service.approvalStatus] ?? APPROVAL_META.pending
              return (
                <li key={service._id} className="card p-5">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    {/* Thumb */}
                    <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-36">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={service.image}
                        alt={service.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">{service.title}</span>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
                            approval.className,
                          )}
                        >
                          {approval.label}
                        </span>
                        {!service.isAvailable ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-200">
                            <EyeOff className="size-3" /> Hidden
                          </span>
                        ) : null}
                      </div>

                      <p className="mt-1.5 text-sm text-slate-600">
                        {service.category} · {service.serviceMode} · {service.serviceArea}
                      </p>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          {formatMoney(service.basePrice)} base
                        </span>
                        <span>{service.estimatedDuration}</span>
                        <span>Added {formatDate(service.createdAt)}</span>
                      </div>

                      {service.approvalStatus === "pending" ? (
                        <p className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
                          <ShieldCheck className="size-3.5" />
                          An admin must approve this listing before customers can see it. Editing it
                          sends it back to review.
                        </p>
                      ) : null}
                      {service.approvalStatus === "rejected" ? (
                        <p className="mt-2 text-xs text-rose-600">
                          This listing was rejected — adjust the details and save again to resubmit.
                        </p>
                      ) : null}
                    </div>

                    {/* Actions */}
                    <div className="flex shrink-0 flex-col gap-2 sm:w-48">
                      <button
                        type="button"
                        onClick={() => handleToggle(service)}
                        disabled={busyId === service._id}
                        className={cn(
                          "inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold transition-colors disabled:opacity-60",
                          service.isAvailable
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                            : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100",
                        )}
                      >
                        {busyId === service._id ? (
                          <Loader2 className="size-4 animate-spin" />
                        ) : service.isAvailable ? (
                          <Eye className="size-4" />
                        ) : (
                          <EyeOff className="size-4" />
                        )}
                        {service.isAvailable ? "Available to customers" : "Switched off"}
                      </button>

                      <Link
                        href={`/dashboard/services/${service._id}/edit`}
                        className="btn-outline !px-3 !py-2 text-sm"
                      >
                        <Pencil className="size-4" />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(service)}
                        disabled={busyId === service._id}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
                      >
                        <Trash2 className="size-4" />
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
