"use client"

import * as React from "react"
import {
  AlertTriangle,
  CalendarDays,
  Camera,
  CheckCircle2,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
} from "lucide-react"

import { api, ApiError } from "@/lib/api"
import { authClient } from "@/lib/auth-client"
import { cn } from "@/lib/utils"
import { formatDate } from "@/lib/booking"

type ProfileDoc = {
  _id: string
  email: string
  name: string
  image?: string
  role: string
  phone?: string
  area?: string
  bio?: string
  createdAt: string
}

const PHONE_RE = /^[+\d][\d\s-]{5,19}$/

const ROLE_BADGE: Record<string, { label: string; className: string }> = {
  admin: { label: "Administrator", className: "bg-violet-50 text-violet-700 ring-violet-200" },
  technician: { label: "Technician", className: "bg-blue-50 text-blue-700 ring-blue-200" },
  customer: { label: "Customer", className: "bg-slate-100 text-slate-700 ring-slate-200" },
}

/** Any role can edit their own profile here; roles never change from this form. */
export default function ProfilePage() {
  const { refetch } = authClient.useSession()
  const [profile, setProfile] = React.useState<ProfileDoc | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const [name, setName] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const [area, setArea] = React.useState("")
  const [bio, setBio] = React.useState("")
  const [image, setImage] = React.useState("")

  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)
  const [notice, setNotice] = React.useState<{ kind: "ok" | "err"; text: string } | null>(null)
  const [uploadingPhoto, setUploadingPhoto] = React.useState(false)
  const [photoError, setPhotoError] = React.useState<string | null>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)

  const load = React.useCallback(() => {
    setError(null)
    api<{ user: ProfileDoc }>("/api/profile")
      .then((res) => {
        const user = res.user
        setProfile(user)
        setName(user.name ?? "")
        setPhone(user.phone ?? "")
        setArea(user.area ?? "")
        setBio(user.bio ?? "")
        setImage(user.image ?? "")
      })
      .catch((err: Error) => setError(err.message))
  }, [])

  React.useEffect(load, [load])

  async function handlePhoto(file: File | undefined) {
    if (!file) return
    setPhotoError(null)

    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY
    if (!apiKey) {
      setPhotoError("Photo upload is not configured (missing ImgBB key).")
      return
    }
    if (!file.type.startsWith("image/")) {
      setPhotoError("Please choose an image file (JPG, PNG or WebP).")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setPhotoError("Image is over 5MB — pick a smaller photo.")
      return
    }

    setUploadingPhoto(true)
    try {
      const formData = new FormData()
      formData.append("image", file)
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: formData,
      })
      const result = await res.json().catch(() => null)
      const url = result?.data?.url as string | undefined
      if (!res.ok || !url) {
        setPhotoError(result?.error?.message || "Photo upload failed. Try again.")
        return
      }
      setImage(url)
      setNotice({ kind: "ok", text: "Photo uploaded — save your changes to keep it." })
    } catch {
      setPhotoError("Photo upload failed. Check your connection and try again.")
    } finally {
      setUploadingPhoto(false)
    }
  }

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {}
    if (name.trim().length < 2) errs.name = "Name must be at least 2 characters."
    if (phone.trim() && !PHONE_RE.test(phone.trim()))
      errs.phone = "Enter a valid phone number (digits, + and spaces)."
    if (area.trim().length > 120) errs.area = "Area must be 120 characters or fewer."
    if (bio.trim().length > 500) errs.bio = "Bio must be 500 characters or fewer."
    return errs
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setNotice(null)

    const errs = validate()
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) return

    setSaving(true)
    try {
      const res = await api<{ user: ProfileDoc; message: string }>("/api/profile", {
        method: "PATCH",
        body: {
          name: name.trim(),
          phone: phone.trim(),
          area: area.trim(),
          bio: bio.trim(),
          ...(image ? { image } : {}),
        },
      })
      setProfile(res.user)
      setNotice({ kind: "ok", text: res.message || "Profile updated." })
      // Keep the BetterAuth session cookie in sync (navbar shows the new name).
      await refetch()
    } catch (err) {
      setNotice({
        kind: "err",
        text: err instanceof ApiError ? err.message : "Could not save your profile.",
      })
    } finally {
      setSaving(false)
    }
  }

  if (error) {
    return (
      <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
        <AlertTriangle className="size-8 text-rose-400" />
        <p className="font-semibold text-slate-800">Could not load your profile</p>
        <p className="max-w-md text-sm text-slate-500">{error}</p>
        <button type="button" onClick={load} className="btn-primary mt-1">
          Try again
        </button>
      </div>
    )
  }

  if (!profile) {
    return (
      <div>
        <div className="h-9 w-48 animate-pulse rounded bg-slate-100" aria-hidden />
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_2fr]">
          <div className="card h-64 animate-pulse bg-slate-50" aria-hidden />
          <div className="card h-64 animate-pulse bg-slate-50" aria-hidden />
        </div>
      </div>
    )
  }

  const roleMeta = ROLE_BADGE[profile.role] ?? ROLE_BADGE.customer

  const inputClass = (invalid?: string) =>
    cn(
      "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2",
      invalid
        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
        : "border-slate-200 focus:border-blue-400 focus:ring-blue-100",
    )

  const label = "block text-sm font-semibold text-slate-700"

  return (
    <div>
      <header>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-900">Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Your contact details and how technicians or customers see you.
        </p>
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

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_2fr]">
        {/* Identity card */}
        <aside className="card h-fit p-5 text-center">
          <div className="relative mx-auto size-24">
            <div className="flex size-24 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-3xl font-extrabold text-slate-400">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={image} alt={profile.name} className="h-full w-full object-cover" />
              ) : (
                (profile.name || profile.email).charAt(0).toUpperCase()
              )}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploadingPhoto}
              className="absolute -bottom-1 -right-1 inline-flex size-9 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
              aria-label="Change profile photo"
            >
              {uploadingPhoto ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Camera className="size-4" />
              )}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => handlePhoto(e.target.files?.[0])}
            />
          </div>

          {photoError ? (
            <p role="alert" className="mt-2 text-xs text-rose-600">
              {photoError}
            </p>
          ) : null}

          <h2 className="mt-3 text-lg font-bold text-slate-900">{profile.name}</h2>
          <p className="mt-0.5 break-all text-sm text-slate-500">{profile.email}</p>
          <span
            className={cn(
              "mt-3 inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset",
              roleMeta.className,
            )}
          >
            {roleMeta.label}
          </span>

          <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-left text-sm text-slate-600">
            <li className="flex items-center gap-2">
              <Mail className="size-4 text-slate-400" />
              <span className="truncate">{profile.email}</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="size-4 text-slate-400" />
              {profile.phone || "No phone added yet"}
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4 text-slate-400" />
              {profile.area || "No area added yet"}
            </li>
            <li className="flex items-center gap-2">
              <CalendarDays className="size-4 text-slate-400" />
              Joined {formatDate(profile.createdAt)}
            </li>
          </ul>

          <p className="mt-4 flex items-start gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-left text-xs text-slate-500">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-slate-400" />
            Roles are assigned by administrators — this form only changes your personal details.
          </p>
        </aside>

        {/* Edit form */}
        <form onSubmit={handleSubmit} noValidate className="card p-5">
          <h2 className="font-bold text-slate-900">Edit details</h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={label} htmlFor="pf-name">
                Full name
              </label>
              <input
                id="pf-name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setFieldErrors((p) => ({ ...p, name: "" }))
                }}
                className={cn("mt-1.5", inputClass(fieldErrors.name))}
                maxLength={80}
              />
              {fieldErrors.name ? (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.name}</p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="pf-phone">
                Phone
              </label>
              <input
                id="pf-phone"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value)
                  setFieldErrors((p) => ({ ...p, phone: "" }))
                }}
                placeholder="+880 17 1234 5678"
                className={cn("mt-1.5", inputClass(fieldErrors.phone))}
              />
              {fieldErrors.phone ? (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.phone}</p>
              ) : null}
            </div>

            <div>
              <label className={label} htmlFor="pf-area">
                Area
              </label>
              <input
                id="pf-area"
                value={area}
                onChange={(e) => {
                  setArea(e.target.value)
                  setFieldErrors((p) => ({ ...p, area: "" }))
                }}
                placeholder="e.g. Mirpur, Dhaka"
                className={cn("mt-1.5", inputClass(fieldErrors.area))}
                maxLength={120}
              />
              {fieldErrors.area ? (
                <p className="mt-1 text-xs text-rose-600">{fieldErrors.area}</p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label className={label} htmlFor="pf-bio">
                Bio
              </label>
              <textarea
                id="pf-bio"
                value={bio}
                onChange={(e) => {
                  setBio(e.target.value)
                  setFieldErrors((p) => ({ ...p, bio: "" }))
                }}
                rows={4}
                maxLength={500}
                placeholder="A sentence or two about you — what you fix, your experience, your area…"
                className={cn("mt-1.5 resize-y", inputClass(fieldErrors.bio))}
              />
              <div className="mt-1 flex items-start justify-between gap-3">
                <span className="text-xs text-rose-600">{fieldErrors.bio}</span>
                <span className="text-xs text-slate-400">{bio.length}/500</span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={saving || uploadingPhoto} className="btn-primary">
              {saving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving…
                </>
              ) : (
                <>
                  <Save className="size-4" />
                  Save changes
                </>
              )}
            </button>
            <p className="text-xs text-slate-500">
              Email and role cannot be changed from here.
            </p>
          </div>
        </form>
      </div>
    </div>
  )
}
