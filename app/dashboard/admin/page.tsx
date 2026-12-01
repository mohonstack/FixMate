"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  CalendarCheck,
  PackageCheck,
  RefreshCw,
  ShieldCheck,
  Users,
} from "lucide-react"

import { api } from "@/lib/api"
import { formatMoney } from "@/lib/booking"

type Stats = {
  users: { total: number; customers: number; technicians: number; admins: number }
  services: { total: number; pending: number; approved: number; rejected: number }
  bookings: { total: number; active: number; paid: number; byStatus: Record<string, number> }
  revenue: { total: number; transactions: number }
}

/** Admin home: platform health at a glance + shortcuts to moderation queues. */
export default function AdminOverviewPage() {
  const [stats, setStats] = React.useState<Stats | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const load = React.useCallback(() => {
    setError(null)
    setStats(null)
    api<{ stats: Stats }>("/api/admin/stats")
      .then((res) => setStats(res.stats))
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(load, [load])

  if (error) {
    return (
      <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
        <AlertTriangle className="size-8 text-rose-400" />
        <p className="font-semibold text-slate-800">Could not load platform stats</p>
        <p className="max-w-md text-sm text-slate-500">{error}</p>
        <button type="button" onClick={load} className="btn-primary mt-1">
          Try again
        </button>
      </div>
    )
  }

  if (!stats) {
    return (
      <div>
        <header className="h-9 w-56 animate-pulse rounded bg-slate-100" aria-hidden />
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" aria-hidden>
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card h-24 animate-pulse bg-slate-50" />
          ))}
        </div>
        <div className="mt-6 h-40 animate-pulse rounded-2xl bg-slate-100" aria-hidden />
      </div>
    )
  }

  const cards = [
    {
      label: "Revenue collected",
      value: formatMoney(stats.revenue.total),
      sub: `${stats.revenue.transactions} Stripe transaction${stats.revenue.transactions === 1 ? "" : "s"}`,
      icon: Banknote,
      tone: "text-emerald-600",
    },
    {
      label: "Accounts",
      value: stats.users.total,
      sub: `${stats.users.customers} customers · ${stats.users.technicians} technicians`,
      icon: Users,
      tone: "text-blue-600",
    },
    {
      label: "Services",
      value: stats.services.total,
      sub: `${stats.services.approved} approved · ${stats.services.pending} pending`,
      icon: PackageCheck,
      tone: "text-violet-600",
    },
    {
      label: "Bookings",
      value: stats.bookings.total,
      sub: `${stats.bookings.active} active · ${stats.bookings.paid} paid`,
      icon: CalendarCheck,
      tone: "text-amber-600",
    },
  ]

  const attention: { label: string; value: string; href: string; cta: string }[] = [
    {
      label: "Services waiting for approval",
      value: `${stats.services.pending} pending`,
      href: "/dashboard/admin/services",
      cta: "Review queue",
    },
    {
      label: "Repair jobs currently open",
      value: `${stats.bookings.active} active`,
      href: "/dashboard/admin/bookings",
      cta: "Open bookings",
    },
    {
      label: "Accounts on the platform",
      value: `${stats.users.total} users`,
      href: "/dashboard/admin/users",
      cta: "Manage users",
    },
  ]

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Platform overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live numbers from the FixMate database — read-only.
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline !px-3.5 !py-2 text-sm">
          <RefreshCw className={"size-4 " + (stats === null ? "animate-spin" : "")} />
          Refresh
        </button>
      </header>

      {/* Headline metrics */}
      <dl className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="card px-5 py-4">
            <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
              <card.icon className={`size-3.5 ${card.tone}`} />
              {card.label}
            </dt>
            <dd className="mt-1.5 text-3xl font-extrabold text-slate-900">{card.value}</dd>
            <p className="mt-1 text-xs text-slate-500">{card.sub}</p>
          </div>
        ))}
      </dl>

      {/* Needs attention */}
      <section className="mt-6">
        <h2 className="flex items-center gap-2 font-bold text-slate-900">
          <ShieldCheck className="size-4 text-blue-600" />
          Needs your attention
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {attention.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="card group flex items-center justify-between gap-3 p-4 transition-shadow hover:shadow-md"
            >
              <div>
                <p className="text-sm font-semibold text-slate-800">{item.label}</p>
                <p className="mt-0.5 text-lg font-extrabold text-slate-900">{item.value}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 group-hover:text-blue-700">
                {item.cta}
                <ArrowUpRight className="size-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Booking mix */}
      <section className="card mt-6 p-5">
        <h2 className="font-bold text-slate-900">Booking mix</h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {Object.entries(stats.bookings.byStatus).map(([status, count]) => (
            <span
              key={status}
              className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold capitalize text-slate-700 ring-1 ring-inset ring-slate-200"
            >
              {status.replace("-", " ")}
              <span className="text-slate-400">{count}</span>
            </span>
          ))}
          {Object.keys(stats.bookings.byStatus).length === 0 ? (
            <span className="text-sm text-slate-500">No bookings yet.</span>
          ) : null}
        </div>
        <p className="mt-4 text-xs text-slate-500">
          Admin accounts: {stats.users.admins} · rejected services: {stats.services.rejected} ·
          customers cannot change roles or statuses — those stay with the owner of each job.
        </p>
      </section>
    </div>
  )
}
