"use client"

import * as React from "react"
import { useRouter, usePathname } from "next/navigation"

import { authClient } from "@/lib/auth-client"

type UserRole = "customer" | "technician" | "admin"

/** Spinner shown while the session is still being resolved on reload. */
export function AuthLoading({ label = "Loading your dashboard…" }: { label?: string }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-muted-foreground">
      <span
        aria-hidden
        className="size-8 animate-spin rounded-full border-2 border-muted-foreground/25 border-t-primary"
      />
      <p className="text-sm">{label}</p>
    </div>
  )
}

/**
 * Protects private routes WITHOUT bouncing a logged-in user to /sign-in on
 * reload: the redirect only happens once the session request has resolved and
 * definitively returned "no user".
 *
 * - roles omitted  -> any signed-in user
 * - roles provided -> mismatched roles are sent to their own dashboard home
 */
export function AuthGuard({
  children,
  roles,
}: {
  children: React.ReactNode
  /** Roles allowed on this route. Omit to allow every signed-in user. */
  roles?: UserRole[]
}) {
  const { data: session, isPending } = authClient.useSession()
  const pathname = usePathname()
  const router = useRouter()
  const [allowed, setAllowed] = React.useState(false)

  const user = session?.user ?? null
  const role = (user?.role as UserRole | undefined) ?? "customer"

  React.useEffect(() => {
    // Still loading: keep showing the spinner, never redirect yet.
    if (isPending) return

    if (!user) {
      const next = encodeURIComponent(pathname)
      router.replace(`/sign-in?redirectTo=${next}`)
      return
    }

    if (roles && !roles.includes(role)) {
      // Wrong section, but still signed in -> their own dashboard, not login.
      router.replace("/dashboard")
      return
    }

    setAllowed(true)
  }, [isPending, user, role, roles, pathname, router])

  if (!allowed) return <AuthLoading />
  return <>{children}</>
}
