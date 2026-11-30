export type UserRole = "customer" | "technician" | "admin"

/** Where each role lands on /dashboard (and after a role mismatch). */
export const ROLE_HOME: Record<UserRole, string> = {
  customer: "/dashboard/bookings",
  technician: "/dashboard/services",
  admin: "/dashboard/admin",
}

export function isUserRole(value: unknown): value is UserRole {
  return value === "customer" || value === "technician" || value === "admin"
}
