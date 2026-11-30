"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Mail, MapPin, Phone, ShieldCheck, Wrench } from "lucide-react"

/** Auth pages render their own full-height shell — no footer there. */
const HIDDEN_ON = ["/sign-in", "/sign-up", "/login", "/register"]

const exploreLinks = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "How It Works", href: "/how-it-works" },
]

const accountLinks = [
  { name: "Sign In", href: "/sign-in" },
  { name: "Create Account", href: "/sign-up" },
  { name: "Dashboard", href: "/dashboard" },
]

const serviceCategories = [
  { name: "Smartphone", hint: "Screen & battery" },
  { name: "Laptop & PC", hint: "Service & upgrades" },
  { name: "AC", hint: "Gas, service, install" },
  { name: "Refrigerator", hint: "Cooling & compressor" },
  { name: "TV", hint: "Display & sound" },
  { name: "Washing Machine", hint: "Motor & drum" },
  { name: "Electrical", hint: "Wiring & fittings" },
]

export default function Footer() {
  const pathname = usePathname()

  if (HIDDEN_ON.includes(pathname)) return null

  return (
    <footer className="w-full border-t border-slate-800 bg-slate-950 text-slate-300">
      <div className="container-page py-14">
        <div className="grid grid-cols-2 gap-10 md:grid-cols-4">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center gap-2">
              <span
                aria-hidden
                className="flex size-10 items-center justify-center rounded-xl bg-blue-600 text-xl font-black text-white"
              >
                F
              </span>
              <span className="text-xl font-extrabold text-white">
                Fix<span className="text-blue-400">Mate</span>
              </span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-400">
              On-demand device & appliance repair. Browse verified technicians,
              track every step of the job, and pay only after the work is done.
            </p>
            <div className="mt-5 flex flex-col gap-2 text-sm text-slate-400">
              <span className="flex items-center gap-2">
                <Mail className="size-4 text-blue-400" /> support@fixmate.com
              </span>
              <span className="flex items-center gap-2">
                <Phone className="size-4 text-blue-400" /> +880 1700-000000
              </span>
              <span className="flex items-center gap-2">
                <MapPin className="size-4 text-blue-400" /> Mirpur, Dhaka, Bangladesh
              </span>
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Explore</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-slate-400 transition-colors hover:text-blue-400">
                    {link.name}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/dashboard" className="text-slate-400 transition-colors hover:text-blue-400">
                  My Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Services</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {serviceCategories.map((category) => (
                <li key={category.name}>
                  <Link
                    href={`/services?category=${encodeURIComponent(category.name)}`}
                    className="text-slate-400 transition-colors hover:text-blue-400"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Account</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-slate-400 transition-colors hover:text-blue-400">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-6 space-y-3">
              <Link
                href="/sign-up?role=technician"
                className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-blue-500"
              >
                <Wrench className="size-4 text-blue-400" />
                Become a Technician
              </Link>
              <p className="flex items-start gap-2 text-xs leading-5 text-slate-500">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                Payment is released only after you approve the completed job.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} FixMate. All rights reserved.</p>
          <p>Built for trustworthy repairs — status tracked, price agreed, payment last.</p>
        </div>
      </div>
    </footer>
  )
}
