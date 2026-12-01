/**
 * Typed fetch wrapper for the FixMate Express API (FixMate-server).
 *
 * Every authenticated call automatically:
 *   1. asks POST /api/token for a JWT (BetterAuth session -> JWT, cached in memory)
 *   2. sends it as `Authorization: Bearer <jwt>`
 *   3. clears the cache and surfaces a clean error on 401
 */

const API_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://localhost:3000"

/** In-memory token cache — never persisted, rebuilt after a reload. */
let cachedToken: { value: string; expiresAt: number } | null = null

export class ApiError extends Error {
  status: number
  constructor(status: number, message: string) {
    super(message)
    this.status = status
    this.name = "ApiError"
  }
}

export function clearToken() {
  cachedToken = null
}

async function fetchToken(): Promise<string | null> {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 30_000) {
    return cachedToken.value
  }
  try {
    const res = await fetch("/api/token", { method: "POST" })
    if (!res.ok) return null
    const data = (await res.json()) as { token?: string; expiresInSeconds?: number }
    if (!data.token) return null
    cachedToken = {
      value: data.token,
      expiresAt: Date.now() + (data.expiresInSeconds ?? 600) * 1000,
    }
    return cachedToken.value
  } catch {
    return null
  }
}

type ApiOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  body?: unknown
  /** Set false for public endpoints. Default: true. */
  auth?: boolean
  headers?: Record<string, string>
}

/** Calls the Express API and returns its JSON payload. Throws ApiError on failure. */
export async function api<T = unknown>(path: string, options: ApiOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true, headers = {} } = options

  const finalHeaders: Record<string, string> = { ...headers }
  if (body !== undefined) finalHeaders["Content-Type"] = "application/json"
  if (auth) {
    const token = await fetchToken()
    if (!token) throw new ApiError(401, "Please sign in to continue.")
    finalHeaders["Authorization"] = `Bearer ${token}`
  }

  let res: Response
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      cache: "no-store",
    })
  } catch {
    throw new ApiError(0, "Cannot reach the server. Please check your connection.")
  }

  let data: { message?: string } | null = null
  try {
    data = (await res.json()) as { message?: string }
  } catch {
    data = null
  }

  if (!res.ok) {
    // The JWT expired or was rejected: drop it so the next call re-mints.
    if (res.status === 401) clearToken()
    throw new ApiError(res.status, data?.message || `Request failed (${res.status}).`)
  }

  return data as T
}
