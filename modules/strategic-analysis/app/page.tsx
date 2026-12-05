"use client"

import { RotateCcw } from "lucide-react"
import { clearResult, usePersistentState } from "@/lib/suite/store"
import UserProfileSetup from "@/modules/strategic-analysis/components/user-profile-setup"
import MatrixWizard from "@/modules/strategic-analysis/components/matrix-wizard"

export default function Home() {
  const [userProfile, setUserProfile] = usePersistentState<any>("strategic-analysis:profile", null)

  if (!userProfile) {
    return <UserProfileSetup onComplete={setUserProfile} />
  }

  const restart = () => {
    if (!window.confirm("Start a new analysis? Your current matrices will be cleared.")) return
    ;["profile", "step", "data", "case-seed"].forEach((k) => localStorage.removeItem(`stratsim:state:strategic-analysis:${k}`))
    clearResult("strategic-analysis")
    window.location.reload()
  }

  return (
    <div className="relative">
      <button
        onClick={restart}
        className="absolute right-4 top-4 z-10 inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground/80 hover:bg-muted md:right-8 md:top-8"
      >
        <RotateCcw className="h-3.5 w-3.5" /> New analysis
      </button>
      <MatrixWizard userProfile={userProfile} />
    </div>
  )
}
