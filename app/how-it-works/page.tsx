import Link from "next/link"
import type { Metadata } from "next"
import {
  ArrowRight,
  Ban,
  CheckCircle2,
  ClipboardList,
  CreditCard,
  Receipt,
  ShieldCheck,
  UserRound,
  Wrench,
} from "lucide-react"

export const metadata: Metadata = {
  title: "How It Works",
  description:
    "The full FixMate workflow: repair requests, the job status pipeline, admin approval and pay-after-completion payments.",
}

const CUSTOMER_STEPS = [
  {
    title: "Browse & pick a service",
    body: "Search the catalog by category, area, price or duration. Every listing is approved by an admin first.",
    icon: ClipboardList,
  },
  {
    title: "Send your repair request",
    body: "Add your phone, address, preferred date and a short problem description. The job starts as “Requested”.",
    icon: UserRound,
  },
  {
    title: "Track the job live",
    body: "Acceptance, work in progress, completion — each stage is stamped by the technician so you always know what is happening.",
    icon: Wrench,
  },
  {
    title: "Pay only when it is done",
    body: "The Pay Now button appears on completed, unpaid jobs. Checkout with Stripe and keep a receipt in your payment history.",
    icon: CreditCard,
  },
]

const TECHNICIAN_STEPS = [
  {
    title: "Create your services",
    body: "Title, category, photo (uploaded through ImgBB), base price, duration, mode and service area.",
  },
  {
    title: "Wait for admin approval",
    body: "New and edited listings stay hidden until an admin approves them. Editing a service sends it back to review.",
  },
  {
    title: "Respond to requests",
    body: "Accept or reject incoming jobs, move accepted work to in-progress, then complete it with the final amount.",
  },
  {
    title: "Get paid",
    body: "Once a job is completed the customer pays online — the transaction lands in your earnings list.",
  },
]

/** The status pipeline exactly as the API enforces it. */
const PIPELINE = [
  { label: "Requested", note: "Customer sends the request", tone: "slate" },
  { label: "Accepted", note: "Technician accepts", tone: "blue" },
  { label: "In Progress", note: "Work started", tone: "blue" },
  { label: "Completed", note: "Final amount set", tone: "green" },
  { label: "Paid", note: "Stripe checkout done", tone: "emerald" },
] as const

const BRANCHES = [
  { from: "Requested", to: "Rejected", who: "Technician" },
  { from: "Requested", to: "Cancelled", who: "Customer" },
]

export default function HowItWorksPage() {
  return (
    <>
      {/* Header */}
      <section className="border-b border-slate-100 bg-slate-50/70">
        <div className="container-page py-16 text-center sm:py-20">
          <p className="section-eyebrow">How it works</p>
          <h1 className="mx-auto mt-4 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            A repair you can watch from request to payment.
          </h1>
          <p className="section-lead mx-auto text-center">
            FixMate keeps three parties honest with one shared pipeline: the customer books,
            the technician executes, the admin moderates — and money only moves at the end.
          </p>
        </div>
      </section>

      {/* Customer journey */}
      <section className="container-page section">
        <p className="section-eyebrow">For customers</p>
        <h2 className="section-title">From broken to fixed in four moves</h2>

        <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {CUSTOMER_STEPS.map(({ title, body, icon: Icon }, index) => (
            <li key={title} className="card relative p-6">
              <span className="absolute right-5 top-5 text-3xl font-black text-slate-100">
                0{index + 1}
              </span>
              <span className="flex size-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Technician journey */}
      <section className="bg-white">
        <div className="container-page pb-16">
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-8 sm:p-10">
            <p className="section-eyebrow">For technicians</p>
            <h2 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Your own structured job queue
            </h2>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {TECHNICIAN_STEPS.map((step, index) => (
                <div key={step.title} className="rounded-2xl bg-white p-5 shadow-sm">
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
                    Step {index + 1}
                  </span>
                  <h3 className="mt-2 font-bold text-slate-900">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{step.body}</p>
                </div>
              ))}
            </div>

            <p className="mt-8 flex items-start gap-2 text-sm text-slate-600">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
              Only the technician who owns a job can update it. Customers only ever touch their
              own requests — and everyone else is read-only.
            </p>
          </div>
        </div>
      </section>

      {/* Status pipeline */}
      <section className="container-page pb-20">
        <p className="section-eyebrow">The job status pipeline</p>
        <h2 className="section-title">One direction, two exits</h2>
        <p className="section-lead">
          The server rejects any transition that is not on this path — no skipping stages,
          no reopening a cancelled job, no changes after payment.
        </p>

        <div className="mt-10 flex flex-col items-stretch gap-3 lg:flex-row lg:items-center">
          {PIPELINE.map((step, index) => (
            <div key={step.label} className="contents">
              <div
                className={
                  "flex-1 rounded-xl border p-4 text-center " +
                  (step.tone === "slate"
                    ? "border-slate-200 bg-white"
                    : step.tone === "blue"
                      ? "border-blue-200 bg-blue-50"
                      : "border-emerald-200 bg-emerald-50")
                }
              >
                <p
                  className={
                    "text-sm font-bold " +
                    (step.tone === "slate"
                      ? "text-slate-700"
                      : step.tone === "blue"
                        ? "text-blue-700"
                        : "text-emerald-700")
                  }
                >
                  {step.label}
                </p>
                <p className="mt-1 text-xs text-slate-500">{step.note}</p>
              </div>
              {index < PIPELINE.length - 1 ? (
                <ArrowRight className="mx-auto size-5 shrink-0 rotate-90 text-slate-300 lg:rotate-0" />
              ) : null}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {BRANCHES.map((branch) => (
            <div
              key={branch.to}
              className="flex flex-1 items-center gap-3 rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm"
            >
              <Ban className="size-4 shrink-0 text-rose-500" />
              <span className="text-slate-700">
                <strong>{branch.from}</strong> → <strong>{branch.to}</strong> is possible
                (only {branch.who} can do it, and only from this stage)
              </span>
            </div>
          ))}
        </div>

        {/* Payment promise */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="card p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Receipt className="size-5" />
            </span>
            <h3 className="mt-4 font-bold text-slate-900">Amounts come from the technician</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              The final amount is set when the job is completed. It defaults to the listed base
              price but the technician can adjust it to the real scope of work — visible to you
              before you pay a single cent.
            </p>
          </div>
          <div className="card p-6">
            <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </span>
            <h3 className="mt-4 font-bold text-slate-900">Stripe secures the payment</h3>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Checkout runs on Stripe. A signed webhook marks the job paid — one booking can only
              ever be paid once, and every transaction shows up in your payment history.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page pb-20">
        <div className="card flex flex-col items-start justify-between gap-6 bg-slate-950 p-8 text-white sm:flex-row sm:items-center sm:p-10">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">Ready to start?</h2>
            <p className="mt-2 text-sm text-slate-400">
              Create an account as a customer to book, or as a technician to list services.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/services" className="btn-primary">
              Browse services
            </Link>
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-blue-500 hover:text-white"
            >
              Create an account
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
