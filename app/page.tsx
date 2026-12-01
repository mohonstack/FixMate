import Link from "next/link"
import {
  ArrowRight,
  ClipboardList,
  CreditCard,
  Laptop,
  MonitorSmartphone,
  PackageCheck,
  Refrigerator,
  ShieldCheck,
  Snowflake,
  Tv,
  Wallet,
  WashingMachine,
  Wrench,
  Zap,
} from "lucide-react"

import Hero from "@/components/Hero"
import ServiceCard, { type ServiceSummary } from "@/components/service-card"

export const metadata = {
  title: "FixMate — Device & Appliance Repair, Booked Online",
  description:
    "Book verified technicians for smartphone, laptop, AC, refrigerator, TV and washing machine repairs. Track every step and pay only after the job is done.",
}

const CATEGORIES = [
  { name: "Smartphone", icon: MonitorSmartphone },
  { name: "Laptop & PC", icon: Laptop },
  { name: "AC", icon: Snowflake },
  { name: "Refrigerator", icon: Refrigerator },
  { name: "TV", icon: Tv },
  { name: "Washing Machine", icon: WashingMachine },
  { name: "Electrical", icon: Zap },
]

const STEPS = [
  {
    icon: ClipboardList,
    title: "Send a request",
    body: "Pick a service, describe the problem, share your address and preferred date.",
  },
  {
    icon: Wrench,
    title: "Technician starts the job",
    body: "They accept, work in progress, then complete — you watch every step live.",
  },
  {
    icon: ShieldCheck,
    title: "Review the result",
    body: "The technician sets the final amount only when the job is actually completed.",
  },
  {
    icon: CreditCard,
    title: "Pay online afterwards",
    body: "Stripe checkout unlocks for completed jobs. No advance payment, ever.",
  },
]

const VALUES = [
  {
    icon: ShieldCheck,
    title: "Verified technicians",
    body: "Every listing is reviewed and approved by our admin team before it goes public.",
  },
  {
    icon: Wallet,
    title: "Pay after completion",
    body: "Your money moves only when the job status flips to completed — never before.",
  },
  {
    icon: PackageCheck,
    title: "Trackable jobs",
    body: "Requested → Accepted → In Progress → Completed. No black box after handover.",
  },
]

/** Featured services from the API; degrades to an empty state if it is down. */
async function getFeaturedServices(): Promise<ServiceSummary[]> {
  try {
    const base = process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL ?? ""
    const res = await fetch(`${base}/api/services?limit=6&sort=newest`, {
      cache: "no-store",
    })
    if (!res.ok) return []
    const data = await res.json()
    return Array.isArray(data.services) ? data.services : []
  } catch {
    return []
  }
}

export default async function HomePage() {
  const featured = await getFeaturedServices()

  return (
    <>
      <Hero />

      {/* ---------------- Categories ---------------- */}
      <section className="border-y border-slate-100 bg-slate-50/70">
        <div className="container-page py-12">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="section-eyebrow">Browse by category</p>
              <h2 className="text-xl font-bold text-slate-900 sm:text-2xl">
                What needs fixing today?
              </h2>
            </div>
            <Link
              href="/services"
              className="text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              View all services →
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
            {CATEGORIES.map(({ name, icon: Icon }) => (
              <Link
                key={name}
                href={`/services?category=${encodeURIComponent(name)}`}
                className="card flex flex-col items-center gap-2 px-3 py-5 text-center transition-all hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <span className="flex size-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                  <Icon className="size-5" />
                </span>
                <span className="text-xs font-semibold leading-tight text-slate-700">{name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Featured services ---------------- */}
      <section className="container-page section">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="section-eyebrow">Approved listings</p>
            <h2 className="section-title">Popular repair services</h2>
            <p className="section-lead">
              Every service below was submitted by a technician and approved by our admins.
            </p>
          </div>
          <Link href="/services" className="btn-outline shrink-0">
            Browse catalog
            <ArrowRight className="size-4" />
          </Link>
        </div>

        {featured.length > 0 ? (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((service) => (
              <ServiceCard key={service._id} service={service} />
            ))}
          </div>
        ) : (
          <div className="card mt-10 flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Wrench className="size-8 text-slate-300" />
            <p className="font-semibold text-slate-700">No services published yet</p>
            <p className="max-w-md text-sm text-slate-500">
              Technicians are still getting their listings approved. Check the full catalog in a
              moment, or apply to offer your own services.
            </p>
            <Link href="/services" className="btn-primary mt-2">
              Check the catalog
            </Link>
          </div>
        )}
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="bg-slate-950 text-white">
        <div className="container-page section">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-400">
            How FixMate works
          </p>
          <h2 className="mt-3 max-w-2xl text-3xl font-extrabold tracking-tight sm:text-4xl">
            Four steps, zero surprises.
          </h2>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, body }, index) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition-colors hover:border-blue-500/50"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-blue-600/15 text-blue-400">
                    <Icon className="size-5" />
                  </span>
                  <span className="text-3xl font-black text-slate-700">0{index + 1}</span>
                </div>
                <h3 className="mt-5 font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-400">{body}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link href="/how-it-works" className="btn-primary">
              See the full workflow
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="/services"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-700 px-5 py-3 text-sm font-semibold text-slate-200 transition-colors hover:border-blue-500 hover:text-white"
            >
              Start with a service
            </Link>
          </div>
        </div>
      </section>

      {/* ---------------- Why FixMate ---------------- */}
      <section className="container-page section">
        <p className="section-eyebrow">Why FixMate</p>
        <h2 className="section-title">Repair without the guesswork</h2>
        <p className="section-lead">
          Handing over a device should not feel like a leap of faith. FixMate keeps the job,
            the price and the payment visible the whole way.
        </p>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, body }) => (
            <div key={title} className="card p-6">
              <span className="flex size-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-4 font-bold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- CTA band ---------------- */}
      <section className="container-page pb-20">
        <div className="card overflow-hidden bg-gradient-to-br from-blue-700 to-blue-600 p-8 text-white sm:p-12">
          <div className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div>
              <h2 className="max-w-xl text-2xl font-extrabold tracking-tight sm:text-3xl">
                Need a repair? Or do you fix things for a living?
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-blue-100 sm:text-base">
                Customers book in under a minute. Technicians get a structured place to list
                services and manage incoming jobs.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-bold text-blue-700 transition-colors hover:bg-blue-50"
              >
                Find a technician
                <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/sign-up?role=technician"
                className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
              >
                Join as technician
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
