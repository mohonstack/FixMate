"use client"

import * as React from "react"
import {
  AlertTriangle,
  CheckCircle2,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react"

import { api, ApiError } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { formatDate } from "@/lib/booking"

type UserDoc = {
  _id: string
  email: string
  name: string
  image?: string
  role: "customer" | "technician" | "admin"
  phone?: string
  area?: string
  createdAt: string
}

const ROLE_META: Record<string, { label: string; className: string }> = {
  admin: { label: "Admin", className: "bg-violet-50 text-violet-700 ring-violet-200" },
  technician: {
    label: "Technician",
    className: "bg-blue-50 text-blue-700 ring-blue-200",
  },
  customer: { label: "Customer", className: "bg-slate-100 text-slate-700 ring-slate-200" },
}

const ROLES = ["customer", "technician", "admin"] as const
type RoleFilter = "all" | (typeof ROLES)[number]

/** Admin: browse accounts and change roles (server guards last-admin/self). */
export default function AdminUsersPage() {
  const { data: session } = authClient.useSession()
  const [users, setUsers] = React.useState<UserDoc[] | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [query, setQuery] = React.useState("")
  const [roleFilter, setRoleFilter] = React.useState<RoleFilter>("all")
  const [busyEmail, setBusyEmail] = React.useState<string | null>(null)
  const [notice, setNotice] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null)

  const myEmail = session?.user?.email

  const load = React.useCallback(() => {
    setError(null)
    setUsers(null)
    api<{ users: UserDoc[] }>("/api/admin/users")
      .then((res) => setUsers(res.users ?? []))
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(load, [load])

  const visible = (users ?? []).filter((user) => {
    if (roleFilter !== "all" && user.role !== roleFilter) return false
    if (!query.trim()) return true
    const needle = query.trim().toLowerCase()
    return [user.name, user.email, user.area ?? ""].join(" ").toLowerCase().includes(needle)
  })

  const summary = users
    ? {
        total: users.length,
        customers: users.filter((u) => u.role === "customer").length,
        technicians: users.filter((u) => u.role === "technician").length,
        admins: users.filter((u) => u.role === "admin").length,
      }
    : null

  async function changeRole(user: UserDoc, role: (typeof ROLES)[number]) {
    if (role === user.role) return
    const confirmed = window.confirm(
      `Change ${user.email} from ${user.role} to ${role}?` +
        (role === "admin" ? " They will gain full admin powers." : ""),
    )
    if (!confirmed) return

    setBusyEmail(user.email)
    setNotice(null)
    try {
      const res = await api<{ message: string }>("/api/admin/users/role", {
        method: "PATCH",
        body: { email: user.email, role },
      })
      setNotice({ kind: "ok", text: res.message })
      load()
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof ApiError ? err.message : "Could not change the role.",
      })
    } finally {
      setBusyEmail(null)
    }
  }

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Users</h1>
          <p className="mt-1 text-sm text-slate-600">
            Every account on FixMate — promote technicians, grant or revoke admin access.
          </p>
        </div>
        <button type="button" onClick={load} className="btn-outline !px-3.5 !py-2 text-sm">
          <RefreshCw className={"size-4 " + (users === null ? "animate-spin" : "")} />
          Refresh
        </button>
      </header>

      {notice ? (
        <div
          role="status"
          className={
            "mt-4 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm " +
            (notice.kind === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700")
          }
        >
          {notice.kind === "ok" ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
          ) : (
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          )}
          {notice.text}
        </div>
      ) : null}

      {summary ? (
        <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Total users
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">{summary.total}</dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Customers
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-slate-900">
              {summary.customers}
            </dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Technicians
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-blue-600">
              {summary.technicians}
            </dd>
          </div>
          <div className="card px-4 py-3">
            <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">
              Admins
            </dt>
            <dd className="mt-1 text-2xl font-extrabold text-violet-600">{summary.admins}</dd>
          </div>
        </dl>
      ) : null}

      {/* Search + role filter */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, email or area…"
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
          />
        </div>
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value as RoleFilter)}
          className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100"
        >
          <option value="all">All roles</option>
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5">
        {error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertTriangle className="size-8 text-rose-400" />
            <p className="font-semibold text-slate-800">Could not load users</p>
            <p className="max-w-md text-sm text-slate-500">{error}</p>
            <button type="button" onClick={load} className="btn-primary mt-1">
              Try again
            </button>
          </div>
        ) : users === null ? (
          <div className="space-y-4" aria-hidden>
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="card animate-pulse p-5">
                <div className="h-5 w-1/3 rounded bg-slate-100" />
                <div className="mt-3 h-4 w-1/2 rounded bg-slate-100" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <Users className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">No users match</p>
            <p className="max-w-md text-sm text-slate-500">
              Try another search term or role filter.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {visible.map((user) => {
              const meta = ROLE_META[user.role] ?? ROLE_META.customer
              const isSelf = user.email === myEmail
              return (
                <li
                  key={user._id}
                  className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center"
                >
                  {/* Identity */}
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-sm font-bold text-slate-500">
                      {user.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.image}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        (user.name || user.email).charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-2 font-semibold text-slate-900">
                        {user.name || "—"}
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
                            meta.className,
                          )}
                        >
                          {meta.label}
                        </span>
                        {isSelf ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                            <ShieldCheck className="size-3" /> you
                          </span>
                        ) : null}
                      </p>
                      <p className="truncate text-sm text-slate-500">{user.email}</p>
                      <p className="mt-0.5 text-xs text-slate-400">
                        {user.phone ? `${user.phone} · ` : ""}
                        {user.area ? `${user.area} · ` : ""}
                        joined {formatDate(user.createdAt)}
                      </p>
                    </div>
                  </div>

                  {/* Role control */}
                  <div className="flex shrink-0 items-center gap-2">
                    <label htmlFor={`role-${user._id}`} className="sr-only">
                      Role for {user.email}
                    </label>
                    <select
                      id={`role-${user._id}`}
                      value={user.role}
                      disabled={isSelf || busyEmail === user.email}
                      onChange={(e) => changeRole(user, e.target.value as (typeof ROLES)[number])}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 focus:border-blue-400 focus:outline-none focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {users && users.length > 0 ? (
        <p className="mt-3 text-xs text-slate-500">
          Showing {visible.length} of {users.length} accounts. The server refuses self role
          changes and always keeps at least one admin.
        </p>
      ) : null}
    </div>
  )
}
