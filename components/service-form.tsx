"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import {
  AlertTriangle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Save,
} from "lucide-react"

import { api, ApiError } from "@/lib/api"
import { cn } from "@/lib/utils"
import {
  CATEGORIES,
  EMPTY_SERVICE_VALUES,
  SERVICE_MODES,
  type ServiceValues,
} from "@/lib/services"

type FieldErrors = Partial<Record<keyof ServiceValues, string>>

function validate(values: ServiceValues): FieldErrors {
  const errors: FieldErrors = {}
  if (values.title.trim().length < 4) errors.title = "Title must be at least 4 characters."
  if (!values.category) errors.category = "Pick a category."
  if (values.description.trim().length < 10)
    errors.description = "Describe the service in at least 10 characters."
  if (!values.image) errors.image = "A service photo is required — customers book what they see."
  const price = Number(values.basePrice)
  if (!Number.isFinite(price) || price <= 0) errors.basePrice = "Enter a base price above 0."
  if (values.estimatedDuration.trim().length < 2)
    errors.estimatedDuration = "e.g. “45 minutes” or “1–2 days”."
  if (!values.serviceMode) errors.serviceMode = "Pick how you deliver this service."
  if (values.serviceArea.trim().length < 2) errors.serviceArea = "Where do you offer it?"
  return errors
}

/**
 * The create/edit form for a technician listing.
 * Pass `serviceId` + `initial` to edit; omit both to create.
 * Photos upload straight to ImgBB through the API (key stays server-side).
 */
export default function ServiceForm({
  serviceId,
  initial,
}: {
  serviceId?: string
  initial?: Partial<ServiceValues>
}) {
  const router = useRouter()
  const [values, setValues] = React.useState<ServiceValues>({
    ...EMPTY_SERVICE_VALUES,
    ...initial,
  })
  const [errors, setErrors] = React.useState<FieldErrors>({})
  const [submitting, setSubmitting] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)
  const [saved, setSaved] = React.useState(false)
  const [uploading, setUploading] = React.useState(false)
  const [uploadError, setUploadError] = React.useState<string | null>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)

  const isEdit = Boolean(serviceId)

  function set<K extends keyof ServiceValues>(key: K, value: ServiceValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function handleFile(file: File | undefined) {
    if (!file) return
    setUploadError(null)

    if (!file.type.startsWith("image/")) {
      setUploadError("Please choose an image file (JPG, PNG or WebP).")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Image is over 5MB — please pick a smaller photo.")
      return
    }
    // ImgBB rejects tiny placeholders (1×1 pixels etc.)
    if (file.size < 2 * 1024) {
      setUploadError("That image is too small to be a service photo.")
      return
    }

    setUploading(true)
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result))
        reader.onerror = () => reject(new Error("Could not read the file."))
        reader.readAsDataURL(file)
      })

      const res = await api<{ url: string }>("/api/upload", {
        method: "POST",
        body: { image: dataUrl, name: file.name.replace(/\.[^.]+$/, "") },
      })
      set("image", res.url)
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : "Upload failed. Try another photo.")
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setFormError(null)

    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) {
      // Focus the first invalid field for keyboard users
      const first = document.querySelector<HTMLElement>("[data-invalid='true']")
      first?.focus()
      return
    }

    setSubmitting(true)
    const payload = {
      title: values.title.trim(),
      category: values.category,
      description: values.description.trim(),
      image: values.image,
      basePrice: Number(values.basePrice),
      estimatedDuration: values.estimatedDuration.trim(),
      serviceMode: values.serviceMode,
      serviceArea: values.serviceArea.trim(),
    }

    try {
      if (isEdit) {
        await api(`/api/services/${serviceId}`, { method: "PUT", body: payload })
      } else {
        await api("/api/services", { method: "POST", body: payload })
      }
      setSaved(true)
      setTimeout(() => router.push("/dashboard/services"), 700)
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not save the service.")
      setSubmitting(false)
    }
  }

  const inputClass = (invalid?: string) =>
    cn(
      "w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2",
      invalid
        ? "border-rose-300 focus:border-rose-400 focus:ring-rose-200"
        : "border-slate-200 focus:border-blue-400 focus:ring-blue-100",
    )

  const label = "block text-sm font-semibold text-slate-700"
  const hint = "mt-1 text-xs text-slate-500"

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-3">
      {/* -------- main column -------- */}
      <div className="space-y-5 lg:col-span-2">
        <div>
          <label className={label} htmlFor="svc-title">
            Service title
          </label>
          <input
            id="svc-title"
            data-invalid={errors.title ? "true" : undefined}
            value={values.title}
            onChange={(e) => set("title", e.target.value)}
            placeholder="e.g. iPhone 13 screen replacement"
            className={cn("mt-1.5", inputClass(errors.title))}
            maxLength={120}
          />
          {errors.title ? (
            <p className="mt-1 text-xs text-rose-600">{errors.title}</p>
          ) : (
            <p className={hint}>Lead with the device and the fix — this is what customers scan.</p>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className={label} htmlFor="svc-category">
              Category
            </label>
            <select
              id="svc-category"
              value={values.category}
              onChange={(e) => set("category", e.target.value)}
              className={cn("mt-1.5", inputClass(errors.category))}
            >
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={label} htmlFor="svc-mode">
              Service mode
            </label>
            <select
              id="svc-mode"
              value={values.serviceMode}
              onChange={(e) => set("serviceMode", e.target.value)}
              className={cn("mt-1.5", inputClass(errors.serviceMode))}
            >
              {SERVICE_MODES.map((mode) => (
                <option key={mode}>{mode}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className={label} htmlFor="svc-description">
            Description
          </label>
          <textarea
            id="svc-description"
            data-invalid={errors.description ? "true" : undefined}
            value={values.description}
            onChange={(e) => set("description", e.target.value)}
            rows={6}
            maxLength={2000}
            placeholder="What is included, what parts you use, what the customer should expect…"
            className={cn("mt-1.5 resize-y", inputClass(errors.description))}
          />
          <div className="mt-1 flex items-start justify-between gap-3">
            <span className="text-xs text-rose-600">{errors.description}</span>
            <span className="text-xs text-slate-400">{values.description.length}/2000</span>
          </div>
        </div>

        <div>
          <label className={label} htmlFor="svc-area">
            Service area
          </label>
          <input
            id="svc-area"
            data-invalid={errors.serviceArea ? "true" : undefined}
            value={values.serviceArea}
            onChange={(e) => set("serviceArea", e.target.value)}
            placeholder="e.g. Mirpur, Dhanmondi & Uttara, Dhaka"
            className={cn("mt-1.5", inputClass(errors.serviceArea))}
            maxLength={120}
          />
          {errors.serviceArea ? (
            <p className="mt-1 text-xs text-rose-600">{errors.serviceArea}</p>
          ) : null}
        </div>
      </div>

      {/* -------- side column -------- */}
      <div className="space-y-5">
        {/* Photo */}
        <div className="card p-4">
          <p className={label}>Service photo</p>
          <div className="mt-2 overflow-hidden rounded-xl border border-dashed border-slate-200 bg-slate-50">
            {values.image ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={values.image}
                  alt="Service preview"
                  className="h-40 w-full object-cover"
                />
                {uploading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/70">
                    <Loader2 className="size-5 animate-spin text-blue-600" />
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="flex h-40 flex-col items-center justify-center gap-1 px-4 text-center">
                <ImagePlus className="size-7 text-slate-300" />
                <p className="text-xs text-slate-500">
                  {uploading ? "Uploading…" : "No photo yet"}
                </p>
              </div>
            )}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => handleFile(e.target.files?.[0])}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={uploading}
            className="btn-outline mt-3 w-full !py-2 text-sm"
          >
            {uploading ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <ImagePlus className="size-4" />
            )}
            {values.image ? "Replace photo" : "Upload photo"}
          </button>

          {uploadError ? (
            <p role="alert" className="mt-2 flex items-start gap-1.5 text-xs text-rose-600">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              {uploadError}
            </p>
          ) : errors.image ? (
            <p className="mt-2 text-xs text-rose-600">{errors.image}</p>
          ) : null}
        </div>

        {/* Price & duration */}
        <div className="card space-y-4 p-4">
          <div>
            <label className={label} htmlFor="svc-price">
              Base price (USD)
            </label>
            <div className="relative mt-1.5">
              <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-sm text-slate-400">
                $
              </span>
              <input
                id="svc-price"
                type="number"
                min={1}
                step="1"
                data-invalid={errors.basePrice ? "true" : undefined}
                value={values.basePrice}
                onChange={(e) => set("basePrice", e.target.value)}
                placeholder="49"
                className={cn("pl-8", inputClass(errors.basePrice))}
              />
            </div>
            {errors.basePrice ? (
              <p className="mt-1 text-xs text-rose-600">{errors.basePrice}</p>
            ) : (
              <p className={hint}>The final amount is agreed on the job itself.</p>
            )}
          </div>

          <div>
            <label className={label} htmlFor="svc-duration">
              Estimated duration
            </label>
            <input
              id="svc-duration"
              value={values.estimatedDuration}
              onChange={(e) => set("estimatedDuration", e.target.value)}
              placeholder="e.g. 45 minutes"
              className={cn("mt-1.5", inputClass(errors.estimatedDuration))}
              maxLength={60}
            />
            {errors.estimatedDuration ? (
              <p className="mt-1 text-xs text-rose-600">{errors.estimatedDuration}</p>
            ) : null}
          </div>
        </div>

        {/* Submit */}
        <div className="card p-4">
          {formError ? (
            <p
              role="alert"
              className="mb-3 flex items-start gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700"
            >
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" />
              {formError}
            </p>
          ) : null}
          {saved ? (
            <p className="mb-3 flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="size-3.5" />
              Saved — taking you back to your services.
            </p>
          ) : null}

          <button type="submit" disabled={submitting || uploading} className="btn-primary w-full">
            {submitting ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="size-4" />
                {isEdit ? "Save changes" : "Create service"}
              </>
            )}
          </button>
          <p className="mt-2 text-center text-xs text-slate-500">
            {isEdit
              ? "Editing an approved listing sends it back to admin review."
              : "An admin reviews new listings before customers can see them."}
          </p>
        </div>
      </div>
    </form>
  )
}
