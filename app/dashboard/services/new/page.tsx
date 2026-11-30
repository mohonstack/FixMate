"use client"

import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import ServiceForm from "@/components/service-form"

/** Technician: create a new service listing. */
export default function NewServicePage() {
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
          Add a service
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">
          Describe the repair, set your base price and upload a clear photo. The listing goes live
          after an admin approves it.
        </p>
      </header>

      <div className="mt-6">
        <ServiceForm />
      </div>
    </div>
  )
}
