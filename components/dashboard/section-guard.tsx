import { AuthGuard } from "@/components/auth-guard"
import type { UserRole } from "@/lib/roles"

/**
 * Role gate for one dashboard section. Wrong-role visitors are sent to their
 * own dashboard home — never to /sign-in.
 *
 * Usage: app/dashboard/<section>/layout.tsx
 */
export function SectionGuard({
  children,
  roles,
}: {
  children: React.ReactNode
  roles: UserRole[]
}) {
  return <AuthGuard roles={roles}>{children}</AuthGuard>
}
