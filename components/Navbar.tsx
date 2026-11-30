"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard } from "lucide-react"

import { cn } from "@/lib/utils"
import { authClient } from "@/lib/auth-client"
import { UserAvatar } from "@/components/user-avatar"

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "Services", href: "/services" },
  { name: "How It Works", href: "/how-it-works" },
] as const

/** Sticky top bar: brand, primary links, auth-aware CTA. */
const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false)
  const pathname = usePathname()
  const { data: session, isPending } = authClient.useSession()
  const isSignedIn = Boolean(session?.user)

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/")

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="container-page">
        <div className="flex h-16 items-center justify-between gap-4 lg:h-20">
          {/* Brand */}
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span
              aria-hidden
              className="flex size-9 items-center justify-center rounded-xl bg-blue-600 text-lg font-black text-white shadow-sm shadow-blue-600/30"
            >
              F
            </span>
            <span className="text-xl font-extrabold tracking-tight text-slate-900">
              Fix<span className="text-blue-600">Mate</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  isActive(link.href)
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Auth area */}
          <div className="hidden items-center gap-3 md:flex">
            {isPending ? (
              <span aria-hidden className="h-9 w-28 animate-pulse rounded-lg bg-slate-100" />
            ) : isSignedIn ? (
              <>
                <Link href="/dashboard" className="btn-primary !px-4 !py-2.5 text-sm">
                  <LayoutDashboard className="size-4" />
                  Dashboard
                </Link>
                <UserAvatar />
              </>
            ) : (
              <>
                <Link
                  href="/sign-in"
                  className="rounded-lg px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="rounded-lg bg-blue-600 px-4.5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-blue-600/30 transition-colors hover:bg-blue-700"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>

          {/* Mobile toggle */}
          <button
            onClick={() => setIsOpen((v) => !v)}
            className="rounded-lg p-2 text-slate-700 transition-colors hover:bg-slate-100 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={isOpen}
          >
            {isOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile navigation */}
        {isOpen && (
          <div className="border-t border-slate-100 pb-5 md:hidden">
            <div className="flex flex-col gap-1 pt-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive(link.href)
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-700 hover:bg-slate-100",
                  )}
                >
                  {link.name}
                </Link>
              ))}

              <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-4">
                {isSignedIn ? (
                  <Link
                    href="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="btn-primary w-full text-sm"
                  >
                    <LayoutDashboard className="size-4" />
                    Go to Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      href="/sign-in"
                      onClick={() => setIsOpen(false)}
                      className="btn-outline w-full text-sm"
                    >
                      Sign In
                    </Link>
                    <Link
                      href="/sign-up"
                      onClick={() => setIsOpen(false)}
                      className="btn-primary w-full text-sm"
                    >
                      Create Account
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

export default Navbar
