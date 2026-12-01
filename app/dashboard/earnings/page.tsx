"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react"

import { api } from "@/lib/api"
import { formatDate, formatMoney } from "@/lib/booking"

type PaymentDoc = {
  _id: string
  bookingId: string
  serviceTitle: string
  customerName: string
  amount: number
  currency: string
  transactionId?: string
  paidAt: string
}

/** Technician earnings: cleared Stripe payments for their completed jobs. */
export default function TechnicianEarningsPage() {
  const [payments, setPayments] = React.useState<PaymentDoc[] | null>(null)
  const [total, setTotal] = React.useState(0)
  const [error, setError] = React.useState<string | null>(null)

  const load = React.useCallback(() => {
    setError(null)
    setPayments(null)
    api<{ payments: PaymentDoc[]; count: number; revenue: number }>(
      "/api/payments?scope=technician",
    )
      .then((res) => {
        setPayments(res.payments ?? [])
        setTotal(res.revenue ?? 0)
      })
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(load, [load])

  const now = new Date()
  const thisMonth = (payments ?? [])
    .filter((payment) => {
      const date = new Date(payment.paidAt)
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()
    })
    .reduce((sum, payment) => sum + payment.amount, 0)
  const monthLabel = now.toLocaleDateString("en-US", { month: "long" })

  const avg = payments && payments.length > 0 ? total / payments.length : 0

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Earnings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Recorded the moment a customer&apos;s Stripe payment clears for a completed job.
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline !px-3.5 !py-2 text-sm">
          <RefreshCw className={"size-4 " + (payments === null ? "animate-spin" : "")} />
          Refresh
        </button>
      </header>

      {/* Summary */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card px-5 py-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <TrendingUp className="size-3.5" /> Total earned
          </p>
          <p className="mt-1.5 text-3xl font-extrabold text-slate-900">
            {formatMoney(total)}
          </p>
        </div>
        <div className="card px-5 py-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <CalendarClock className="size-3.5" /> {monthLabel}
          </p>
          <p className="mt-1.5 text-3xl font-extrabold text-emerald-600">
            {formatMoney(thisMonth)}
          </p>
        </div>
        <div className="card px-5 py-4">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
            <Wallet className="size-3.5" /> Paid jobs
          </p>
          <p className="mt-1.5 text-3xl font-extrabold text-slate-900">
            {payments?.length ?? "—"}
          </p>
        </div>
        <div className="card px-5 py-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Average per job
          </p>
          <p className="mt-1.5 text-3xl font-extrabold text-slate-900">
            {payments && payments.length > 0 ? formatMoney(avg) : "—"}
          </p>
        </div>
      </div>

      {/* List */}
      <div className="mt-6">
        {error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertTriangle className="size-8 text-rose-400" />
            <p className="font-semibold text-slate-800">Could not load earnings</p>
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
            <Wallet className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">No earnings yet</p>
            <p className="max-w-md text-sm text-slate-500">
              Complete a job and let the customer pay — the cleared payment shows up here
              immediately with its Stripe reference.
            </p>
            <Link href="/dashboard/jobs" className="btn-primary mt-2">
              View incoming jobs
            </Link>
          </div>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <tr>
                  <th className="px-5 py-3">Paid on</th>
                  <th className="px-5 py-3">Service</th>
                  <th className="hidden px-5 py-3 sm:table-cell">Customer</th>
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-600">
                      {formatDate(payment.paidAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">{payment.serviceTitle}</p>
                    </td>
                    <td className="hidden px-5 py-3.5 text-slate-600 sm:table-cell">
                      {payment.customerName}
                    </td>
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
