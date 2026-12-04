import Link from "next/link"
import { BrandMark } from "@/components/suite/brand"

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-ink px-6 text-center text-white">
      <div>
        <BrandMark className="mx-auto h-14 w-14" />
        <h1 className="mt-6 font-display text-4xl font-semibold">Off the map</h1>
        <p className="mt-2 text-white/70">That page is not part of the suite.</p>
        <Link href="/dashboard" className="mt-6 inline-block rounded-xl bg-gold px-5 py-3 font-semibold text-ink">Back to the dashboard</Link>
      </div>
    </main>
  )
}
