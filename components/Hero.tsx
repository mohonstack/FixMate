import Link from "next/link"
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  Clock3,
  CreditCard,
  Smartphone,
} from "lucide-react"

/** Mock job-tracking card: shows the transparent status pipeline at a glance. */
const PIPELINE = [
  { label: "Requested", state: "done" },
  { label: "Accepted", state: "done" },
  { label: "In Progress", state: "active" },
  { label: "Completed", state: "todo" },
] as const

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-white">
      {/* Soft brand glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 right-0 h-96 w-96 rounded-full bg-blue-100 blur-3xl opacity-70"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-amber-100 blur-3xl opacity-60"
      />

      <div className="container-page relative grid items-center gap-14 py-16 md:grid-cols-2 lg:py-24">
        {/* ---------- Copy ---------- */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700">
            <BadgeCheck size={16} />
            Verified technicians · Pay after completion
          </div>

          <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-900 md:text-5xl lg:text-[3.4rem]">
            Broken device?
            <span className="block text-blue-600">Fixed by a pro you can trust.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 md:text-lg">
            FixMate connects you with verified repair technicians for phones, laptops,
            ACs, fridges, TVs and more. Send a request, track every step of the job,
            and pay online <strong className="text-slate-900">only after the work is done</strong>.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/services" className="btn-primary">
              Explore Services
              <ArrowRight className="size-4" />
            </Link>
            <Link href="/sign-up?role=technician" className="btn-outline">
              Become a Technician
            </Link>
          </div>

          {/* Trust indicators */}
          <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-slate-100 pt-7">
            {[
              { icon: BadgeCheck, term: "Verified", desc: "technicians" },
              { icon: Clock3, term: "Live", desc: "job tracking" },
              { icon: CreditCard, term: "Pay last", desc: "not before" },
            ].map(({ icon: Icon, term, desc }) => (
              <div key={term} className="flex items-start gap-2">
                <Icon className="mt-0.5 size-5 shrink-0 text-blue-600" />
                <div>
                  <dt className="text-sm font-bold text-slate-900">{term}</dt>
                  <dd className="text-xs text-slate-500">{desc}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>

        {/* ---------- Job tracking mock ---------- */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="card relative z-10 p-6 shadow-xl shadow-slate-200/60 sm:p-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Repair job #A-1042
                </p>
                <h3 className="mt-1 text-lg font-bold text-slate-900">
                  iPhone 13 — Screen Replacement
                </h3>
              </div>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Smartphone className="size-6" />
              </span>
            </div>

            {/* Status pipeline */}
            <ol className="mt-6 space-y-4">
              {PIPELINE.map((step, index) => (
                <li key={step.label} className="flex items-center gap-3">
                  <span
                    className={[
                      "flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      step.state === "done"
                        ? "bg-blue-600 text-white"
                        : step.state === "active"
                          ? "border-2 border-blue-600 bg-white text-blue-600"
                          : "border border-slate-200 bg-slate-50 text-slate-400",
                    ].join(" ")}
                  >
                    {step.state === "done" ? <CheckCircle2 className="size-4" /> : index + 1}
                  </span>
                  <span
                    className={
                      step.state === "todo"
                        ? "text-sm font-medium text-slate-400"
                        : "text-sm font-semibold text-slate-900"
                    }
                  >
                    {step.label}
                  </span>
                  {step.state === "active" ? (
                    <span className="ml-auto rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                      Technician on the way
                    </span>
                  ) : null}
                </li>
              ))}
            </ol>

            {/* Pay-after banner */}
            <div className="mt-6 flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3">
              <div>
                <p className="text-xs font-medium text-emerald-700">Final amount (set by technician)</p>
                <p className="text-lg font-extrabold text-emerald-800">$55.00</p>
              </div>
              <span className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white">
                Pay Now
              </span>
            </div>
            <p className="mt-3 text-center text-xs text-slate-500">
              Unlocking only when the job status becomes <strong>Completed</strong>.
            </p>
          </div>

          {/* Floating badge */}
          <div className="absolute -bottom-5 -left-4 z-20 hidden items-center gap-3 rounded-xl border border-slate-100 bg-white px-4 py-3 shadow-lg shadow-slate-200/70 sm:flex">
            <span className="flex size-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
              <CheckCircle2 className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">Job completed</p>
              <p className="text-xs text-slate-500">Customer approved the repair</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
