"use client"

import * as React from "react"
import Link from "next/link"
import { useParams } from "next/navigation"
import { AlertTriangle, ArrowLeft, Loader2 } from "lucide-react"

import { api } from "@/lib/api"
import ServiceForm from "@/components/service-form"
import type { ServiceDoc, ServiceValues } from "@/lib/services"

/** Technician: edit one of their own listings (returns it to admin review). */
export default function EditServicePage() {
  const params = useParams<{ id: string }>()
  const [service, setService] = React.useState<ServiceDoc | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    api<{ services: ServiceDoc[] }>("/api/services/mine")
      .then((res) => {
        const found = (res.services ?? []).find((item) => item._id === params.id)
        if (!found) setError("That service was not found in your listings.")
        else setService(found)
      })
      .catch((err: Error) => setError(err.message))
  }, [params.id])

  const initial: ServiceValues | undefined = service
    ? {
        title: service.title,
        category: service.category,
        description: service.description,
        image: service.image,
        basePrice: String(service.basePrice),
        estimatedDuration: service.estimatedDuration,
        serviceMode: service.serviceMode,
        serviceArea: service.serviceArea,
      }
    : undefined

  return (
    <div>
      <header>
        <Link
          href="/dashboard/services"
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="size-4" />
          My services
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
          Edit service
        </h1>
      </header>

      <div className="mt-6">
        {error ? (
          <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
            <AlertTriangle className="size-8 text-rose-400" />
            <p className="font-semibold text-slate-800">Cannot edit this service</p>
            <p className="max-w-md text-sm text-slate-500">{error}</p>
            <Link href="/dashboard/services" className="btn-primary mt-1">
              Back to my services
            </Link>
          </div>
        ) : !service ? (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Loader2 className="size-4 animate-spin text-blue-600" />
            Loading the listing…
          </div>
        ) : (
          <ServiceForm serviceId={service._id} initial={initial} />
        )}
      </div>
    </div>
  )
}
