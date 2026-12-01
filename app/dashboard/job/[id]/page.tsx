"use client"

import * as React from "react"
import Link from "next/link"
import { useParams, useSearchParams } from "next/navigation"
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Loader2,
  MapPin,
  Phone,
  Play,
  RefreshCw,
  ShieldCheck,
  UserRound,
  Wrench,
  XCircle,
} from "lucide-react"

import { api, ApiError } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { canCancel, canPay, formatDate, formatMoney, type BookingDoc } from "@/lib/booking"
import { PaymentBadge, StatusBadge } from "@/components/status-badge"
import BookingTimeline from "@/components/booking-timeline"
import PayNowButton from "@/components/pay-now-button"
import { AuthLoading } from "@/components/auth-guard"

/**
 * Shared booking detail page (role aware):
 * - customer  : cancel while requested, pay once completed
 * - technician: accept / reject / start / complete (with final amount)
 * - admin     : read-only monitoring
 */
export default function BookingDetailPage() {
  const params = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const { data: session } = authClient.useSession()

  const [booking, setBooking] = React.useState<BookingDoc | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [notice, setNotice] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null)
  const [finalAmountInput, setFinalAmountInput] = React.useState("")

  const paymentBanner = searchParams.get("payment") // success | cancelled
  const sessionId = searchParams.get("session_id")

  const load = React.useCallback(() => {
    setError(null)
    api<{ booking: BookingDoc }>(`/api/bookings/${params.id}`)
      .then((res) => {
        setBooking(res.booking)
        // Pre-fill the completion amount with the last known value or the base price
        setFinalAmountInput(
          res.booking.finalAmount != null
            ? String(res.booking.finalAmount)
            : String(res.booking.basePrice ?? ""),
        )
      })
      .catch((err: Error) => setError(err.message))
  }, [params.id])

  React.useEffect(load, [load])

  // After a Stripe redirect: verify the session with the API (which talks to
  // Stripe) so the job flips to paid even if the webhook is still in transit.
  const verifying = React.useRef(false)
  React.useEffect(() => {
    if (paymentBanner !== "success" || !sessionId || verifying.current) return
    verifying.current = true

    let cancelled = false

    const verify = async () => {
      for (let attempt = 0; attempt < 3 && !cancelled; attempt++) {
        try {
          const res = await api<{ paid: boolean; message: string }>("/api/payments/verify", {
            method: "POST",
            body: { sessionId },
          })
          if (cancelled) return
          if (res.paid) {
            setBooking((prev) => (prev ? { ...prev, paymentStatus: "paid" } : prev))
            setNotice({ kind: "ok", text: "Payment recorded. Thank you — the job is fully paid." })
            return
          }
        } catch {
          // fall through to retry
        }
        await new Promise((resolve) => setTimeout(resolve, 2500))
      }
      if (!cancelled) {
        setNotice({
          kind: "ok",
          text: "Payment received by Stripe — it will appear in your payment history momentarily.",
        })
      }
    }

    verify()
    return () => {
      cancelled = true
    }
  }, [paymentBanner, sessionId])

  async function handleCancel() {
    if (!booking) return
    if (!window.confirm(`Cancel the request for “${booking.serviceTitle}”?`)) return
    await changeStatus("cancelled")
  }

  /**
   * Technician pipeline moves. The server re-checks ownership and the
   * allowed transition — this UI only offers the legal next step.
   */
  async function changeStatus(status: string, amount?: number) {
    if (!booking) return
    setBusy(true)
    setNotice(null)
    try {
      const res = await api<{ booking: BookingDoc; message: string }>(
        `/api/bookings/${booking._id}/status`,
        {
          method: "PATCH",
          body: amount != null ? { status, finalAmount: amount } : { status },
        },
      )
      setBooking(res.booking)
      setNotice({ kind: "ok", text: res.message })
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof ApiError ? err.message : "Could not update this job.",
      })
    } finally {
      setBusy(false)
    }
  }

  function handleReject() {
    if (!booking) return
    if (!window.confirm(`Reject the request for “${booking.serviceTitle}”?`)) return
    changeStatus("rejected")
  }

  function handleComplete() {
    if (!booking) return
    const amount = Number(finalAmountInput)
    if (!Number.isFinite(amount) || amount <= 0) {
      setNotice({ kind: "err", text: "Enter the final amount (greater than 0) before completing." })
      return
    }
    changeStatus("completed", amount)
  }

  if (error) {
    return (
      <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
        <AlertTriangle className="size-8 text-rose-400" />
        <p className="font-semibold text-slate-800">Booking could not be loaded</p>
        <p className="max-w-md text-sm text-slate-500">{error}</p>
        <button type="button" onClick={load} className="btn-primary mt-1">
          Try again
        </button>
      </div>
    )
  }

  if (!booking) return <AuthLoading label="Loading job…" />

  const amount = booking.finalAmount ?? booking.basePrice
  const viewerEmail = session?.user?.email
  // BetterAuth's inferred type omits "admin" from additionalFields — widen it.
  const viewerRole = (session?.user?.role as string | undefined) ?? "customer"
  const isOwnerTechnician =
    viewerRole === "technician" && booking.technicianEmail === viewerEmail
  const isAdmin = viewerRole === "admin"
  const isCustomerViewer = booking.customerEmail === viewerEmail

  const backHref = isOwnerTechnician
    ? "/dashboard/jobs"
    : isAdmin
      ? "/dashboard/admin/bookings"
      : "/dashboard/bookings"
  const backLabel = isOwnerTechnician
    ? "Back to incoming jobs"
    : isAdmin
      ? "Back to all bookings"
      : "Back to my requests"

  return (
    <div>
      <Link
        href={backHref}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-blue-600"
      >
        <ArrowLeft className="size-4" />
        {backLabel}
      </Link>

      {/* Payment return banners (Stripe redirect) */}
      {paymentBanner === "success" ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <ClipboardList className="mt-0.5 size-4 shrink-0" />
          Payment submitted — confirming with Stripe…
        </div>
      ) : paymentBanner === "cancelled" ? (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          Checkout was cancelled — this job is still unpaid and you can pay anytime.
        </div>
      ) : null}

      {notice ? (
        <div
          className={
            "mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm " +
            (notice.kind === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700")
          }
        >
          {notice.kind === "ok" ? (
            <ClipboardList className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          )}
          {notice.text}
        </div>
      ) : null}

      {/* Header */}
      <header className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">
              {booking.serviceTitle}
            </h1>
            <StatusBadge status={booking.status} />
            <PaymentBadge paid={booking.paymentStatus === "paid"} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Job #{booking._id.slice(-6).toUpperCase()} · {booking.category}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={load} className="btn-outline !px-3.5 !py-2 text-sm">
            <RefreshCw className="size-4" />
            Refresh
          </button>
          {canCancel(booking) && isCustomerViewer ? (
            <button
              type="button"
              onClick={handleCancel}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
            >
              {busy ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />}
              Cancel request
            </button>
          ) : null}
        </div>
      </header>

      {/* Technician pipeline actions — the server independently enforces
          ownership and the legal transition for every one of these. */}
      {isOwnerTechnician ? (
        <section className="card mt-6 border-blue-100 p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Wrench className="size-4 text-blue-600" />
            <h2 className="font-bold text-slate-900">Technician actions</h2>
            <span className="text-xs text-slate-400">next step in the repair pipeline</span>
          </div>

          {booking.status === "requested" ? (
            <div className="mt-4">
              <p className="text-sm text-slate-600">
                {booking.customerName} is waiting for your decision on this request.
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => changeStatus("accepted")}
                  disabled={busy}
                  className="btn-primary !px-4 !py-2.5 text-sm"
                >
                  {busy ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="size-4" />
                  )}
                  Accept job
                </button>
                <button
                  type="button"
                  onClick={handleReject}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2.5 text-sm font-semibold text-rose-600 transition-colors hover:bg-rose-50 disabled:opacity-60"
                >
                  <XCircle className="size-4" />
                  Reject
                </button>
              </div>
            </div>
          ) : booking.status === "accepted" ? (
            <div className="mt-4">
              <p className="text-sm text-slate-600">
                You accepted this job — start work when you are on site.
              </p>
              <button
                type="button"
                onClick={() => changeStatus("in-progress")}
                disabled={busy}
                className="btn-primary mt-3 !px-4 !py-2.5 text-sm"
              >
                {busy ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
                Start job
              </button>
            </div>
          ) : booking.status === "in-progress" ? (
            <div className="mt-4 max-w-sm">
              <p className="text-sm text-slate-600">
                Finish the repair, confirm the final amount, then complete the job.
              </p>
              <label
                htmlFor="final-amount"
                className="mt-3 block text-sm font-semibold text-slate-700"
              >
                Final amount (USD)
              </label>
              <div className="relative mt-1.5">
                <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm text-slate-400">
                  $
                </span>
                <input
                  id="final-amount"
                  type="number"
                  min={1}
                  step="1"
                  value={finalAmountInput}
                  onChange={(e) => setFinalAmountInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-8 pr-3.5 text-sm text-slate-900 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Base price was {formatMoney(booking.basePrice)} — adjust if parts or labour differ.
              </p>
              <button
                type="button"
                onClick={handleComplete}
                disabled={busy}
                className="btn-primary mt-3 w-full !py-2.5 text-sm"
              >
                {busy ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <BadgeCheck className="size-4" />
                )}
                Mark completed
              </button>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-600">
              Nothing to do — this job is{" "}
              <strong className="text-slate-800">
                {booking.status.replace("-", " ")}
              </strong>
              .
            </p>
          )}
        </section>
      ) : isAdmin ? (
        <section className="card mt-6 bg-slate-50 p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="size-4 text-slate-400" />
            <h2 className="font-bold text-slate-700">Admin view</h2>
          </div>
          <p className="mt-1.5 text-sm text-slate-500">
            Read-only monitoring — status changes belong to the customer and the assigned
            technician.
          </p>
        </section>
      ) : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Left: details */}
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="font-bold text-slate-900">Job details</h2>

            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <UserRound className="size-3.5" /> Technician
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-800">
                  {booking.technicianName}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <Phone className="size-3.5" /> Contact phone
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-800">
                  {booking.customerPhone}
                </dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <MapPin className="size-3.5" /> Address
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-800">{booking.address}</dd>
              </div>
              <div>
                <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <CalendarDays className="size-3.5" /> Preferred date
                </dt>
                <dd className="mt-1 text-sm font-semibold text-slate-800">
                  {formatDate(booking.preferredDate)}
                </dd>
              </div>
            </dl>

            <div className="mt-4">
              <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Problem description
              </dt>
              <dd className="mt-1.5 whitespace-pre-wrap rounded-lg bg-slate-50 p-3.5 text-sm leading-6 text-slate-700">
                {booking.problemDescription}
              </dd>
            </div>
          </section>

          {/* Amounts */}
          <section className="card p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Listed base price
                </p>
                <p className="mt-1 text-lg font-bold text-slate-900">
                  {formatMoney(booking.basePrice)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  {booking.finalAmount ? "Final amount" : "Final amount (set on completion)"}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {booking.finalAmount ? formatMoney(booking.finalAmount) : "—"}
                </p>
              </div>
            </div>
            {canPay(booking) && isCustomerViewer ? (
              <div className="mt-4 space-y-3">
                <p className="rounded-lg bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-800">
                  The job is completed — payment of <strong>{formatMoney(amount)}</strong> is due
                  now.
                </p>
                <PayNowButton bookingId={booking._id} amount={amount} />
                <p className="text-center text-xs text-slate-500">
                  Secure checkout powered by Stripe · the technician is paid for this job.
                </p>
              </div>
            ) : booking.paymentStatus === "paid" ? (
              <p className="mt-3 rounded-lg bg-emerald-50 px-3.5 py-2.5 text-sm font-medium text-emerald-800">
                Paid in full — receipt available in your payment history.
              </p>
            ) : booking.status === "completed" && isOwnerTechnician ? (
              <p className="mt-3 rounded-lg bg-amber-50 px-3.5 py-2.5 text-sm font-medium text-amber-800">
                Completed — waiting for the customer to pay{" "}
                <strong>{formatMoney(amount)}</strong>. You will be paid once the payment clears.
              </p>
            ) : null}
          </section>
        </div>

        {/* Right: timeline */}
        <section className="card h-fit p-5 lg:sticky lg:top-24">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-slate-900">Job progress</h2>
            <Wrench className="size-4.5 text-slate-300" />
          </div>
          <div className="mt-5">
            <BookingTimeline booking={booking} />
          </div>
        </section>
      </div>
    </div>
  )
}
