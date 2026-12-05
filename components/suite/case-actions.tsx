"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowRight, Download, Loader2, Upload } from "lucide-react"
import { toast } from "sonner"
import type { CaseStudy } from "@/lib/suite/cases"
import { loadAnalyzerCase, loadCase } from "@/lib/suite/case-loaders"
import { downloadCasePdf } from "@/lib/suite/report"
import { getSuiteState } from "@/lib/suite/store"

export function CaseActions({ c, compact = false }: { c: CaseStudy; compact?: boolean }) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)

  const load = (fn: () => string | null) => {
    if (!window.confirm("Load this case into the simulator? It replaces what you have entered there.")) return
    const href = fn()
    if (!href) return
    toast.success("Case data loaded", { description: getSuiteState().participant ? undefined : "Sign in to open the simulator." })
    if (getSuiteState().participant) window.location.assign(href)
    else router.push("/")
  }

  const btn = "inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition"
  return (
    <div className="no-print flex flex-wrap gap-2">
      {c.loadable && (
        <button onClick={() => load(() => loadCase(c.id))} className={`${btn} bg-primary text-primary-foreground hover:brightness-110`}>
          <Upload className="h-4 w-4" /> Load case data{compact ? "" : " into the simulator"}
        </button>
      )}
      {["ife", "efe", "cpm"].includes(c.id) && (
        <button onClick={() => load(loadAnalyzerCase)} className={`${btn} border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10`}>
          <Upload className="h-4 w-4" /> Load IFE + EFE + CPM into Position Analyzer
        </button>
      )}
      <Link href={c.href} className={`${btn} border border-border bg-card hover:bg-muted`}>
        Open simulator <ArrowRight className="h-4 w-4" />
      </Link>
      <button
        onClick={async () => {
          setBusy(true)
          try {
            await downloadCasePdf(c.id)
          } finally {
            setBusy(false)
          }
        }}
        className={`${btn} border border-border bg-card hover:bg-muted`}
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />} Case PDF
      </button>
    </div>
  )
}
