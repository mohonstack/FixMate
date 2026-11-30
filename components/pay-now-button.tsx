"use client"

import * as React from "react"
import { AlertTriangle, CreditCard, Loader2 } from "lucide-react"

import { api, ApiError } from "@/lib/api"
import { formatMoney } from "@/lib/booking"

/**
 * Starts Stripe Checkout for a completed, unpaid job.
 * The API builds the session server-side; we only follow the returned URL.
 */
export default function PayNowButton({
  bookingId,
  amount,
  className = "btn-primary w-full",
}: {
  bookingId: string
  amount?: number | null
  className?: string
}) {
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  async function handlePay() {
    setLoading(true)
    setError(null)
    try {
      const res = await api<{ url: string }>("/api/payments/checkout", {
        method: "POST",
        body: { bookingId },
      })
      if (!res.url) throw new ApiError(500, "Stripe did not return a checkout URL.")
      // Full page redirect: checkout runs entirely on Stripe's domain.
      window.location.href = res.url
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not start the payment.")
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={handlePay}
        disabled={loading}
        className={
          loading
            ? className + " pointer-events-none opacity-70"
            : className
        }
      >
        {loading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Redirecting to Stripe…
          </>
        ) : (
          <>
            <CreditCard className="size-4" />
            Pay {amount != null ? formatMoney(amount) : "now"} with Stripe
          </>
        )}
      </button>

      {error ? (
        <p
          role="alert"
          className="mt-2 flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
        >
          <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
          {error}
        </p>
      ) : null}
    </div>
  )
}
