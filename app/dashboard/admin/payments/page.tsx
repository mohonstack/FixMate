"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  RefreshCw,
  Search,
  TrendingUp,
} from "lucide-react"

import { api } from "@/lib/api"
import { formatDate, formatMoney } from "@/lib/booking"

type PaymentDoc = {
  _id: string
  bookingId: string
  serviceTitle: string
  customerName: string
  customerEmail: string
  technicianName: string
  amount: number
  currency: string
  transactionId?: string
  paidAt: string
}

/** Admin: every Stripe payment across the platform. */
export default function AdminPaymentsPage() {
  const [payments, setPayments] = React.useState<PaymentDoc[] | null>(null)
  const [total, setTotal] = React.useState(0)
  const [error, setError] = React.useState<string | null>(null)
  const [query, setQuery] = React.useState("")

  const load = React.useCallback(() => {
    setError(null)
    setPayments(null)
    api<{ payments: PaymentDoc[]; count: number; revenue: number }>("/api/payments?scope=admin")
      .then((res) => {
        setPayments(res.payments ?? [])
        setTotal(res.revenue ?? 0)
      })
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(load, [load])

  const visible = (payments ?? []).filter((payment) => {
    if (!query.trim()) return true
    const needle = query.trim().toLowerCase()
    return [payment.serviceTitle, payment.customerName, payment.customerEmail, payment.technicianName]
      .join(" ")
      .toLowerCase()
      .includes(needle)
  })

  const avg = payments && payments.length > 0 ? total / payments.length : 0

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Payments
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Every cleared Stripe payment, with the job it belongs to.
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline !px-3.5 !py-2 text-sm">
          <RefreshCw className={"size-4 " + (payments === null ? "animate-spin" : "")} />
          Refresh
        </button>
      </header>

      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="card px-5 py-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <Banknote className="size-3.5" /> Total revenue
          </p>
          <p className="mt-1.5 text-3xl font-extrabold text-emerald-600">{formatMoney(total)}</p>
        </div>
        <div className="card px-5 py-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <TrendingUp className="size-3.5" /> Transactions
          </p>
          <p className="mt-1.5 text-3xl font-extrabold text-slate-900">
            {payments?.length ?? "—"}
          </p>
        </div>
        <div className="card px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Average payment
          </p>
          <p className="mt-1.5 text-3xl font-extrabold text-slate-900">
            {payments && payments.length > 0 ? formatMoney(avg) : "—"}
          </p>
        </div>
      </div>

      {payments && payments.length > 0 ? (
        <div className="relative mt-6">
          <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by service, customer or technician…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
      ) : null}

      <div className="mt-5">
        {error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertTriangle className="size-8 text-rose-400" />
            <p className="font-semibold text-slate-800">Could not load payments</p>
            <p className="max-w-md text-sm text-slate-500">{error}</p>
            <button type="button" onClick={load} className="btn-primary mt-1">
              Try again
            </button>
          </div>
        ) : payments === null ? (
          <div className="card animate-pulse p-6" aria-hidden>
            <div className="h-5 w-1/4 rounded bg-slate-100" />
            <div className="mt-4 space-y-3">
              <div className="h-4 w-full rounded bg-slate-100" />
              <div className="h-4 w-5/6 rounded bg-slate-100" />
            </div>
          </div>
        ) : payments.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Banknote className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">No payments yet</p>
            <p className="max-w-md text-sm text-slate-500">
              Payments appear here the moment customers pay for completed jobs in Stripe test
              mode.
            </p>
          </div>
        ) : visible.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Search className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">No payments match</p>
            <p className="max-w-md text-sm text-slate-500">Try a different search term.</p>
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Paid on</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="px-5 py-3">Customer</th>
                  <th className="px-5 py-3">Technician</th>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((payment) => (
                  <tr key={payment._id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                      {formatDate(payment.paidAt)}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {payment.serviceTitle}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-700">{payment.customerName}</p>
                      <p className="mt-0.5 text-xs text-slate-500">{payment.customerEmail}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{payment.technicianName}</td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      {payment.transactionId ? `${payment.transactionId.slice(0, 14)}…` : "—"}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold text-emerald-600">
                      {formatMoney(payment.amount)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/dashboard/job/${payment.bookingId}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
                      >
                        Job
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
    </div>
  )
}
