"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useHydrated, useSuite } from "@/lib/suite/store"
import { BrandMark } from "./brand"

/** Sends visitors without a participant profile back to the sign-in page. */
export function SuiteGate({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated()
  const { participant } = useSuite()
  const router = useRouter()

  useEffect(() => {
    if (hydrated && !participant) router.replace("/")
  }, [hydrated, participant, router])

  if (!hydrated || !participant) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <BrandMark className="h-12 w-12 animate-pulse" />
      </div>
    )
  }
  return <>{children}</>
}
