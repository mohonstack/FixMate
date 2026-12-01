import Link from "next/link"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  BadgeCheck,
  Clock,
  MapPin,
  Wrench,
  WifiOff,
} from "lucide-react"

import RepairRequestForm from "@/components/repair-request-form"

type Params = { params: Promise<{ id: string }> }

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_API_URL ?? ""

type ServiceDoc = {
  _id: string
  title: string
  category: string
  description: string
  image: string
  basePrice: number
  estimatedDuration: string
  serviceMode: string
  serviceArea: string
  technicianName: string
}

/** Server-side fetch so the detail page is fast and SEO friendly. */
async function getService(id: string): Promise<"error" | ServiceDoc | null> {
  try {
    const res = await fetch(`${API}/api/services/${id}`, { cache: "no-store" })
    if (!res.ok) return res.status === 404 ? null : "error"
    const data = await res.json()
    return data.service ?? null
  } catch {
    return "error"
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params
  const service = await getService(id)
  if (!service || service === "error") return { title: "Service not found" }
  return {
    title: `${service.title} — FixMate`,
    description: service.description.slice(0, 160),
  }
}

export default async function ServiceDetailPage({ params }: Params) {
  const { id } = await params
  const service = await getService(id)

  if (service === "error") {
    return (
      <section className="container-page flex min-h-[50vh] flex-col items-center justify-center gap-4 py-20 text-center">
        <WifiOff className="size-9 text-rose-400" />
        <h1 className="text-xl font-bold text-slate-900">Service data could not be loaded</h1>
        <p className="max-w-md text-sm text-slate-600">
          The API did not respond. Please refresh the page in a moment.
        </p>
        <Link href="/services" className="btn-primary mt-2">
          Back to services
        </Link>
      </section>
    )
  }

  if (!service) notFound()

  return (
    <section className="container-page py-10 sm:py-14">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-blue-600"
      >
        <ArrowLeft className="size-4" />
        Back to all services
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-[1.6fr_1fr]">
        {/* ---------------- Details ---------------- */}
        <article className="min-w-0">
          {/* Banner */}
          <div className="relative aspect-[16/8] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={service.image}
              alt={service.title}
              className="h-full w-full object-cover"
            />
            <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-700 shadow-sm">
              {service.category}
            </span>
          </div>

          <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                {service.title}
              </h1>
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                <BadgeCheck className="size-4 text-blue-600" />
                Listed by <strong className="text-slate-900">{service.technicianName}</strong>
              </p>
            </div>
            <div className="rounded-xl border border-amber-100 bg-amber-50 px-5 py-3 text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">Base price</p>
              <p className="text-2xl font-extrabold text-slate-900">
                ${service.basePrice}
                <span className="text-sm font-semibold text-slate-500"> onwards</span>
              </p>
            </div>
          </div>

          {/* Quick facts */}
          <dl className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              { icon: Clock, label: "Estimated time", value: service.estimatedDuration },
              { icon: Wrench, label: "Service mode", value: service.serviceMode },
              { icon: MapPin, label: "Service area", value: service.serviceArea },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="card p-4">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <Icon className="size-4 text-blue-600" />
                  {label}
                </div>
                <dd className="mt-1.5 text-sm font-bold text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>

          {/* Description */}
          <div className="mt-8">
            <h2 className="text-lg font-bold text-slate-900">About this service</h2>
            <p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">
              {service.description}
            </p>
          </div>

          {/* What happens next */}
          <div className="card mt-8 bg-slate-50 p-6">
            <h2 className="text-lg font-bold text-slate-900">What happens after you send a request?</h2>
            <ol className="mt-4 space-y-2.5 text-sm text-slate-600">
              <li>
                <strong className="text-slate-900">1.</strong> Your job starts as{" "}
                <strong>Requested</strong> — nothing is charged yet.
              </li>
              <li>
                <strong className="text-slate-900">2.</strong> The technician accepts and moves it
                to <strong>In Progress</strong>.
              </li>
              <li>
                <strong className="text-slate-900">3.</strong> On <strong>Completed</strong> they
                set the final amount.
              </li>
              <li>
                <strong className="text-slate-900">4.</strong> Only then does{" "}
                <strong>Pay Now</strong> unlock with Stripe checkout.
              </li>
            </ol>
          </div>
        </article>

        {/* ---------------- Request form (sticky) ---------------- */}
        <aside className="lg:sticky lg:top-24 lg:h-fit">
          <RepairRequestForm serviceId={service._id} serviceTitle={service.title} />
        </aside>
      </div>
    </section>
  )
}
