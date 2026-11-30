"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  LogOut,
  PackageCheck,
  PlusCircle,
  ShieldCheck,
  UserRound,
  Users,
  Wallet,
  Wrench,
} from "lucide-react"

import { cn } from "@/lib/utils"
import { authClient } from "@/lib/auth-client"
import { isUserRole, ROLE_HOME, type UserRole } from "@/lib/roles"

type NavItem = { label: string; href: string; icon: React.ComponentType<{ className?: string }> }

const NAV: Record<UserRole, NavItem[]> = {
  customer: [
    { label: "My Repair Requests", href: "/dashboard/bookings", icon: ClipboardList },
    { label: "Payments", href: "/dashboard/payments", icon: CreditCard },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
  technician: [
    { label: "My Services", href: "/dashboard/services", icon: Wrench },
    { label: "Add Service", href: "/dashboard/services/new", icon: PlusCircle },
    { label: "Incoming Jobs", href: "/dashboard/jobs", icon: ClipboardList },
    { label: "Earnings", href: "/dashboard/earnings", icon: Wallet },
    { label: "Profile", href: "/dashboard/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
    { label: "Service Approval", href: "/dashboard/admin/services", icon: PackageCheck },
    { label: "All Bookings", href: "/dashboard/admin/bookings", icon: ClipboardList },
    { label: "Payments", href: "/dashboard/admin/payments", icon: Wallet },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Profile", href: "/dashboard/profile", icon: ShieldCheck },
  ],
}

const ROLE_LABEL: Record<UserRole, string> = {
  customer: "Customer",
  technician: "Technician",
  admin: "Administrator",
}

export default function DashboardNav() {
  const pathname = usePathname()
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  const user = session?.user ?? null
  const rawRole = user?.role
  const role: UserRole = isUserRole(rawRole) ? rawRole : "customer"

  const home = ROLE_HOME[role]
  const isActive = (href: string) =>
    href === home ? pathname === href : pathname === href || pathname.startsWith(href + "/")

  const handleSignOut = async () => {
    await authClient.signOut()
    router.refresh()
    router.push("/")
  }

  if (isPending) {
    return <aside className="hidden w-64 shrink-0 animate-pulse rounded-xl border bg-muted/40 lg:block" />
  }

  return (
    <aside className="flex w-full shrink-0 flex-col gap-4 lg:sticky lg:top-24 lg:h-fit lg:w-64">
      {/* Account card */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
        <p className="truncate text-xs text-slate-500">{user?.email}</p>
        <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-700">
          {ROLE_LABEL[role]}
        </span>
      </div>

      {/* Navigation — vertical on desktop, scrollable row on mobile */}
      <nav
        aria-label="Dashboard"
        className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-sm lg:flex-col lg:overflow-visible"
      >
        {NAV[role].map((item) => {
          const Icon = item.icon
          const active = isActive(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
              )}
            >
              <Icon className="size-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          )
        })}

        <button
          type="button"
          onClick={handleSignOut}
          className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600 lg:mt-1 lg:border-t lg:border-slate-200 lg:pt-3"
        >
          <LogOut className="size-4 shrink-0" />
          <span>Sign out</span>
        </button>
      </nav>
    </aside>
  )
}
