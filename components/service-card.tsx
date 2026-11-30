import Link from "next/link"
import { Clock, MapPin, Wrench } from "lucide-react"

export type ServiceSummary = {
  _id: string
  title: string
  category: string
  image: string
  basePrice: number
  estimatedDuration?: string
  serviceMode?: string
  serviceArea?: string
  technicianName?: string
  approvalStatus?: string
  isAvailable?: boolean
}

/** Category emoji fallback so a card never looks broken. */
const CATEGORY_EMOJI: Record<string, string> = {
  Smartphone: "📱",
  "Laptop & PC": "💻",
  AC: "❄️",
  Refrigerator: "🧊",
  TV: "📺",
  "Washing Machine": "🧺",
  Electrical: "⚡",
}

/** One service tile used on the landing page and the catalog. */
export default function ServiceCard({ service }: { service: ServiceSummary }) {
  const emoji = CATEGORY_EMOJI[service.category] ?? "🔧"

  return (
    <Link
      href={`/services/${service._id}`}
      className="card group flex flex-col overflow-hidden transition-shadow hover:shadow-xl hover:shadow-slate-200/70"
    >
      {/* Banner */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        {service.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={service.image}
            alt={service.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center text-5xl">{emoji}</span>
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-slate-700 shadow-sm">
          {service.category}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-semibold leading-snug text-slate-900 transition-colors group-hover:text-blue-700">
            {service.title}
          </h3>
          <span className="shrink-0 whitespace-nowrap text-sm font-bold text-amber-600">
            ${service.basePrice}
            <span className="text-xs font-medium text-slate-400">+</span>
          </span>
        </div>

        {service.technicianName ? (
          <p className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
            <Wrench className="size-3.5 text-blue-600" />
            {service.technicianName}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-slate-500">
          {service.serviceArea ? (
            <span className="flex items-center gap-1">
              <MapPin className="size-3.5" />
              {service.serviceArea}
            </span>
          ) : null}
          {service.estimatedDuration ? (
            <span className="flex items-center gap-1">
              <Clock className="size-3.5" />
              {service.estimatedDuration}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  )
}
