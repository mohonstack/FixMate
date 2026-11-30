import type { Metadata } from "next"

import { AuthGuard } from "@/components/auth-guard"
import DashboardNav from "@/components/dashboard/dashboard-nav"

export const metadata: Metadata = {
  title: {
    template: "%s | FixMate Dashboard",
    default: "Dashboard | FixMate",
  },
  description: "Manage your repair requests, services and payments on FixMate.",
}

/**
 * Shell for every private route. AuthGuard waits for the session request
 * before deciding anything, so a hard reload never bounces a signed-in user
 * to /sign-in (and a signed-out visitor lands there exactly once).
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row lg:gap-8 lg:px-8">
        <DashboardNav />
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </AuthGuard>
  )
}
