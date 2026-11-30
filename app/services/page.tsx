import type { Metadata } from "next"
import Link from "next/link"
import { Plug, Snowflake, Wrench, Home } from "lucide-react"

export const metadata: Metadata = {
  title: "Services",
  description: "Trusted professionals for plumbing, electrical, AC and home repair.",
}

const services = [
  {
    name: "Plumbing",
    hint: "Expert plumbers",
    description: "Leaks, blocked drains, pipe fitting and bathroom installations.",
    emoji: "🔧",
    bg: "bg-orange-50",
  },
  {
    name: "Electrical",
    hint: "Safe electrical work",
    description: "Wiring, switches, sockets, fans and fault diagnosis.",
    emoji: "⚡",
    bg: "bg-yellow-50",
  },
  {
    name: "AC Repair",
    hint: "Cooling solutions",
    description: "Servicing, gas refilling, installation and maintenance.",
    emoji: "❄️",
    bg: "bg-green-50",
  },
  {
    name: "Home Repair",
    hint: "Complete solutions",
    description: "Carpentry, painting, appliance fixes and general upkeep.",
    emoji: "🏠",
    bg: "bg-purple-50",
  },
]

const icons = [Wrench, Plug, Snowflake, Home]

export default function ServicesPage() {
  return (
    <div className="bg-white">
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
        <span className="inline-block rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold text-[#246BFD]">
          Our services
        </span>
        <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight text-[#172B4D] sm:text-5xl">
          Every fix your home needs, in one place
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-gray-500 md:text-lg">
          Book verified professionals for the job, track the work, and pay when
          it&apos;s done. No surprises, no guesswork.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((service, index) => {
            const Icon = icons[index]!
            return (
              <div
                key={service.name}
                className="rounded-2xl border border-gray-100 p-6 transition hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100"
              >
                <div
                  className={`mb-4 flex h-14 w-14 items-center justify-center rounded-xl ${service.bg}`}
                >
                  <span aria-hidden className="text-2xl">
                    {service.emoji}
                  </span>
                </div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#172B4D]">
                  {service.name}
                  <Icon aria-hidden className="size-4 text-[#246BFD]" />
                </h2>
                <p className="mt-1 text-sm font-medium text-[#246BFD]">
                  {service.hint}
                </p>
                <p className="mt-3 text-sm leading-6 text-gray-500">
                  {service.description}
                </p>
              </div>
            )
          })}
        </div>

        <div className="mt-14 flex flex-col items-start gap-4 rounded-3xl bg-[#EEF4FF] p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#172B4D]">
              Ready to get started?
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Create an account and book your first professional today.
            </p>
          </div>
          <div className="flex gap-3">
            <Link
              href="/sign-up"
              className="rounded-xl bg-[#246BFD] px-6 py-3 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-[#1749B8]"
            >
              Create Account
            </Link>
            <Link
              href="/sign-in"
              className="rounded-xl border border-gray-200 bg-white px-6 py-3 font-semibold text-[#172B4D] transition hover:border-[#246BFD] hover:text-[#246BFD]"
            >
              Sign In
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
