import Link from "next/link"

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white px-5 py-20 text-center">
      <p className="text-sm font-semibold text-[#246BFD]">404</p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#172B4D] sm:text-4xl">
        This page could not be found
      </h1>
      <p className="mt-4 max-w-md text-base text-gray-500">
        The link may be broken, or the page may have moved.
      </p>
      <Link
        href="/"
        className="mt-8 rounded-xl bg-[#246BFD] px-6 py-3 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-[#1749B8]"
      >
        Back to home
      </Link>
    </div>
  )
}
