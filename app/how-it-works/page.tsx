import type { Metadata } from "next"
import Link from "next/link"
import { ClipboardList, Handshake, Wrench, CreditCard } from "lucide-react"

export const metadata: Metadata = {
  title: "How It Works",
  description: "Four simple steps from booking to a job well done.",
}

const steps = [
  {
    title: "Tell us what's broken",
    description:
      "Describe the problem, pick a service category and choose a time that suits you.",
    icon: ClipboardList,
  },
  {
    title: "Get matched with a pro",
    description:
      "We connect you with a verified professional who has the right skills and reviews.",
    icon: Handshake,
  },
  {
    title: "Track the job",
    description:
      "Follow progress in real time and message your professional if anything changes.",
    icon: Wrench,
  },
  {
    title: "Pay on completion",
    description:
      "Review the work and pay only when you're happy with the result.",
    icon: CreditCard,
  },
]

export default function HowItWorksPage() {
  return (
    <div className="bg-white">
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24">
        <span className="inline-block rounded-full bg-blue-50 px-4 py-1.5 text-sm font-semibold text-[#246BFD]">
          How it works
        </span>
        <h1 className="mt-4 max-w-2xl text-4xl font-bold tracking-tight text-[#172B4D] sm:text-5xl">
          Four steps from booking to a job well done
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-gray-500 md:text-lg">
          FixMate keeps every step simple, transparent and stress-free.
        </p>

        <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => {
            const Icon = step.icon
            return (
              <li
                key={step.title}
                className="relative rounded-2xl border border-gray-100 p-6 transition hover:border-blue-200 hover:shadow-lg hover:shadow-blue-100"
              >
                <span className="absolute top-5 right-5 text-3xl font-bold text-blue-50">
                  {index + 1}
                </span>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#246BFD]">
                  <Icon aria-hidden className="size-6" />
                </span>
                <h2 className="mt-4 text-lg font-bold text-[#172B4D]">
                  {step.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-gray-500">
                  {step.description}
                </p>
              </li>
            )
          })}
        </ol>

        <div className="mt-14 flex flex-col items-start gap-4 rounded-3xl bg-[#EEF4FF] p-8 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-bold text-[#172B4D]">
              Your home, our responsibility
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Join FixMate and get your first fix scheduled today.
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
