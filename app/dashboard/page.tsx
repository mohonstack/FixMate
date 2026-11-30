"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

import { AuthLoading } from "@/components/auth-guard"
import { authClient } from "@/lib/auth-client"
import { isUserRole, ROLE_HOME } from "@/lib/roles"

/**
 * /dashboard is a router: each role goes to its own home section.
 * While the session resolves it renders a spinner (no redirect flash).
 */
export default function DashboardIndexPage() {
  const router = useRouter()
  const { data: session, isPending } = authClient.useSession()

  useEffect(() => {
    if (isPending) return
    const role = session?.user?.role
    router.replace(ROLE_HOME[isUserRole(role) ? role : "customer"])
  }, [isPending, session, router])

  return <AuthLoading label="Opening your dashboard…" />
}
