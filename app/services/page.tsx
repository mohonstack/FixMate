import { Suspense } from "react"
import type { Metadata } from "next"

import ServicesBrowser from "@/components/services-browser"

export const metadata: Metadata = {
  title: "Repair Services",
  description:
    "Browse approved repair services for smartphones, laptops, ACs, refrigerators, TVs, washing machines and electrical work.",
}

export default function ServicesPage() {
  return (
    <>
      {/* Page head */}
      <section className="border-b border-slate-100 bg-slate-50/70">
        <div className="container-page py-12 sm:py-14">
          <p className="section-eyebrow">Service catalog</p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Find the right fix, at the right price
          </h1>
          <p className="section-lead">
            Every listing is submitted by a verified technician and approved by our admins.
              Filter by category, service mode or price — then send a repair request.
          </p>
        </div>
      </section>

      <section className="container-page py-10 sm:py-14">
        {/* Suspense: useSearchParams needs a boundary in a server component */}
        <Suspense
          fallback={
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="card overflow-hidden">
                  <div className="aspect-[16/9] animate-pulse bg-slate-100" />
                  <div className="space-y-3 p-4">
                    <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
                    <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                  </div>
                </div>
              ))}
            </div>
          }
        >
          <ServicesBrowser />
        </Suspense>
      </section>
    </>
  )
}
