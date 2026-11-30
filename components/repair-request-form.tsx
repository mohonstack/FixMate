"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter, usePathname } from "next/navigation"
import { AlertTriangle, CalendarDays, CheckCircle2, ClipboardList, Loader2, MapPin, Phone } from "lucide-react"

import { api, ApiError } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { AuthLoading } from "@/components/auth-guard"

type FormState = {
  customerPhone: string
  address: string
  preferredDate: string
  problemDescription: string
}

const EMPTY: FormState = { customerPhone: "", address: "", preferredDate: "", problemDescription: "" }

const labelClass = "block text-sm font-semibold text-slate-700"

/** Today in YYYY-MM-DD (date inputs need a plain date string). */
function todayISO() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60_000).toISOString().slice(0, 10)
}

/**
 * Repair request form shown on the service detail page.
 * - signed out   -> sign-in CTA that returns to this service
 * - technician   -> explains that only customers can send requests
 * - customer     -> the actual form (POST /api/bookings)
 */
export default function RepairRequestForm({
  serviceId,
  serviceTitle,
}: {
  serviceId: string
  serviceTitle: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()

  const user = session?.user ?? null
  const role = (user?.role as string | undefined) ?? "customer"

  const [values, setValues] = React.useState<FormState>(EMPTY)
  const [error, setError] = React.useState<string | null>(null)
  const [pending, setPending] = React.useState(false)
  const [done, setDone] = React.useState(false)

  // Prefill what we already know about the customer.
  React.useEffect(() => {
    if (!user) return
    const phone = (user as { phone?: string }).phone
    const area = (user as { area?: string }).area
    setValues((prev) => ({
      ...prev,
      customerPhone: prev.customerPhone || phone || "",
      address: prev.address || area || "",
    }))
  }, [user])

  const setField =
    (field: keyof FormState) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setValues((prev) => ({ ...prev, [field]: event.target.value }))

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setError(null)

    if (!values.customerPhone.trim()) return setError("Please add a contact phone number.")
    if (values.address.trim().length < 5) return setError("Please add the service address.")
    if (!values.preferredDate) return setError("Pick a preferred date.")
    if (values.problemDescription.trim().length < 10)
      return setError("Describe the problem in at least 10 characters.")

    setPending(true)
    try {
      await api("/api/bookings", { method: "POST", body: { serviceId, ...values } })
      setDone(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.")
    } finally {
      setPending(false)
    }
  }

  /* ---------------- states ---------------- */

  if (isPending) return <AuthLoading label="Checking your session…" />

  if (done) {
    return (
      <div className="card border-emerald-200 bg-emerald-50/60 p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 size-6 shrink-0 text-emerald-600" />
          <div>
            <h3 className="font-bold text-emerald-900">Request sent to {serviceTitle}</h3>
            <p className="mt-1 text-sm leading-6 text-emerald-800">
              Your job status is <strong>Requested</strong>. The technician will accept or reject
              it — you can watch every change in your dashboard.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/dashboard/bookings" className="btn-primary !py-2.5 text-sm">
                Track this job
              </Link>
              <Link href="/services" className="btn-outline !py-2.5 text-sm">
                Browse more services
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="card p-6">
        <h3 className="font-bold text-slate-900">Want this repair?</h3>
        <p className="mt-1 text-sm leading-6 text-slate-600">
          Sign in (or create a customer account) to send a repair request and track it step by step.
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href={`/sign-in?redirectTo=${encodeURIComponent(pathname)}`}
            className="btn-primary !py-2.5 text-sm"
          >
            Sign in to request
          </Link>
          <Link href="/sign-up" className="btn-outline !py-2.5 text-sm">
            Create account
          </Link>
        </div>
      </div>
    )
  }

  if (role !== "customer") {
    return (
      <div className="card p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-amber-500" />
          <div>
            <h3 className="font-bold text-slate-900">Requests are for customers</h3>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Technician and admin accounts manage services and jobs — they cannot send repair
              requests for themselves.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="card p-6">
      <div className="flex items-center gap-2">
        <ClipboardList className="size-5 text-blue-600" />
        <h3 className="font-bold text-slate-900">Send a repair request</h3>
      </div>

      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="customerPhone" className={labelClass}>
            Contact phone
          </label>
          <div className="relative mt-1.5">
            <Phone className="pointer-events-none absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-slate-400" />
            <input
              id="customerPhone"
              type="tel"
              required
              value={values.customerPhone}
              onChange={setField("customerPhone")}
              placeholder="+880 1712-345678"
              className="input pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="address" className={labelClass}>
            Service address
          </label>
          <div className="relative mt-1.5">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-slate-400" />
            <input
              id="address"
              type="text"
              required
              value={values.address}
              onChange={setField("address")}
              placeholder="House 12, Road 5, Mirpur, Dhaka"
              className="input pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="preferredDate" className={labelClass}>
            Preferred date
          </label>
          <div className="relative mt-1.5">
            <CalendarDays className="pointer-events-none absolute left-3 top-1/2 size-4.5 -translate-y-1/2 text-slate-400" />
            <input
              id="preferredDate"
              type="date"
              required
              min={todayISO()}
              value={values.preferredDate}
              onChange={setField("preferredDate")}
              className="input pl-10"
            />
          </div>
        </div>

        <div>
          <label htmlFor="problemDescription" className={labelClass}>
            What is wrong with the device?
          </label>
          <textarea
            id="problemDescription"
            required
            rows={4}
            minLength={10}
            maxLength={2000}
            value={values.problemDescription}
            onChange={setField("problemDescription")}
            placeholder="The screen cracked after a fall and the touch does not respond on the left side…"
            className="input mt-1.5 resize-y"
          />
          <p className="mt-1 text-xs text-slate-500">
            Minimum 10 characters — this helps the technician arrive prepared.
          </p>
        </div>
      </div>

      {error ? (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700"
        >
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : null}

      <button type="submit" disabled={pending} className="btn-primary mt-5 w-full">
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Sending request…
          </>
        ) : (
          "Send repair request"
        )}
      </button>

      <p className="mt-3 text-center text-xs text-slate-500">
        No payment now — you pay only after the job is completed.
      </p>
    </form>
  )
}
