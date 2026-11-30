"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { Loader2, PackageSearch, Search, SlidersHorizontal, X } from "lucide-react"

import { api } from "@/lib/api"
import ServiceCard, { type ServiceSummary } from "@/components/service-card"

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "title", label: "Name: A → Z" },
] as const

const MODES = ["All", "Home Visit", "Shop Drop-off"] as const

const FALLBACK_CATEGORIES = [
  "Smartphone",
  "Laptop & PC",
  "AC",
  "Refrigerator",
  "TV",
  "Washing Machine",
  "Electrical",
]

type ListResponse = {
  services: ServiceSummary[]
  total: number
  page: number
  pages: number
}

/**
 * Catalog client: mirrors every filter into the URL (so /services?category=AC
 * deep links from the landing page / footer work) and fetches from the API.
 */
export default function ServicesBrowser() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const q = searchParams.get("q") ?? ""
  const category = searchParams.get("category") ?? "All"
  const mode = searchParams.get("mode") ?? "All"
  const sort = searchParams.get("sort") ?? "newest"
  const page = Number(searchParams.get("page") ?? "1")

  const [searchText, setSearchText] = React.useState(q)
  const [data, setData] = React.useState<ListResponse | null>(null)
  const [categories, setCategories] = React.useState<string[]>(FALLBACK_CATEGORIES)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState<string | null>(null)

  const updateParams = React.useCallback(
    (patch: Record<string, string | undefined>) => {
      const next = new URLSearchParams(searchParams.toString())
      for (const [key, value] of Object.entries(patch)) {
        if (!value || value === "All" || (key === "sort" && value === "newest") || (key === "page" && value === "1")) {
          next.delete(key)
        } else {
          next.set(key, value)
        }
      }
      // Any filter change resets pagination.
      if (!("page" in patch)) next.delete("page")
      router.replace(`/services${next.toString() ? `?${next}` : ""}`, { scroll: false })
    },
    [router, searchParams],
  )

  // Load categories once.
  React.useEffect(() => {
    api<{ categories: string[] }>("/api/services/categories", { auth: false })
      .then((res) => res.categories?.length && setCategories(res.categories))
      .catch(() => undefined)
  }, [])

  // Load the list whenever a filter changes.
  React.useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)

    const params = new URLSearchParams({ page: String(page), limit: "12", sort })
    if (q) params.set("q", q)
    if (category !== "All") params.set("category", category)
    if (mode !== "All") params.set("mode", mode)

    api<ListResponse>(`/api/services?${params}`, { auth: false })
      .then((res) => {
        if (!cancelled) setData(res)
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [q, category, mode, sort, page])

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault()
    updateParams({ q: searchText.trim() || undefined })
  }

  const hasFilters = q !== "" || category !== "All" || mode !== "All" || sort !== "newest"

  return (
    <div>
      {/* ---------- Search + sort bar ---------- */}
      <form onSubmit={submitSearch} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            placeholder="Search screen replacement, AC gas fill, Mirpur…"
            aria-label="Search services"
            className="input pl-11"
          />
        </div>
        <button type="submit" className="btn-primary shrink-0">
          Search
        </button>
      </form>

      {/* ---------- Filters ---------- */}
      <div className="mt-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 hidden items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-400 sm:flex">
            <SlidersHorizontal className="size-3.5" />
            Category
          </span>
          <button
            type="button"
            className="chip"
            data-active={category === "All"}
            onClick={() => updateParams({ category: undefined })}
          >
            All
          </button>
          {categories.map((name) => (
            <button
              key={name}
              type="button"
              className="chip"
              data-active={category === name}
              onClick={() => updateParams({ category: name })}
            >
              {name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Service mode */}
          <div className="flex overflow-hidden rounded-lg border border-slate-200">
            {MODES.map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => updateParams({ mode: value === "All" ? undefined : value })}
                aria-pressed={mode === value}
                className={
                  "px-3 py-2 text-xs font-semibold transition-colors " +
                  (mode === value
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-600 hover:bg-slate-50")
                }
              >
                {value}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            Sort
            <select
              value={sort}
              onChange={(event) => updateParams({ sort: event.target.value })}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-blue-500 focus:outline-none"
            >
              {SORTS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          {hasFilters ? (
            <button
              type="button"
              onClick={() => router.replace("/services", { scroll: false })}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <X className="size-3.5" />
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {/* ---------- Results ---------- */}
      <div className="mt-6 min-h-[24rem]">
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-hidden>
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="card overflow-hidden">
                <div className="aspect-[16/9] animate-pulse bg-slate-100" />
                <div className="space-y-3 p-4">
                  <div className="h-4 w-3/4 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                  <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
            <PackageSearch className="size-9 text-rose-400" />
            <p className="font-semibold text-slate-800">Could not load services</p>
            <p className="max-w-md text-sm text-slate-500">{error}</p>
            <button type="button" onClick={() => updateParams({})} className="btn-primary mt-2">
              <Loader2 className="size-4" /> Try again
            </button>
          </div>
        ) : data && data.services.length > 0 ? (
          <>
            <div className="mb-5 flex items-center justify-between text-sm text-slate-500">
              <p>
                <strong className="text-slate-800">{data.total}</strong>{" "}
                {data.total === 1 ? "service" : "services"} found
                {category !== "All" ? ` in ${category}` : ""}
              </p>
              {(q || mode !== "All") && (
                <p>
                  {q ? `“${q}”` : ""}
                  {q && mode !== "All" ? " · " : ""}
                  {mode !== "All" ? mode : ""}
                </p>
              )}
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.services.map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))}
            </div>

            {/* Pagination */}
            {data.pages > 1 ? (
              <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => updateParams({ page: String(page - 1) })}
                  className="btn-outline !px-4 !py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ← Previous
                </button>
                <span className="text-sm text-slate-500">
                  Page <strong className="text-slate-800">{data.page}</strong> of {data.pages}
                </span>
                <button
                  type="button"
                  disabled={page >= data.pages}
                  onClick={() => updateParams({ page: String(page + 1) })}
                  className="btn-outline !px-4 !py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next →
                </button>
              </nav>
            ) : null}
          </>
        ) : (
          <div className="card flex flex-col items-center gap-3 px-6 py-16 text-center">
            <Search className="size-9 text-slate-300" />
            <p className="font-semibold text-slate-800">No services match your filters</p>
            <p className="max-w-md text-sm text-slate-500">
              Try a different category, clear the search, or check back soon — technicians add
              new listings after admin approval.
            </p>
            <button
              type="button"
              onClick={() => router.replace("/services", { scroll: false })}
              className="btn-primary mt-2"
            >
              Show all services
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
