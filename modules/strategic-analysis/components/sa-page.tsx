"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { ArrowRight, CheckCircle2, Circle, FileDown, Loader2, RotateCcw } from "lucide-react"
import { clearResult, reportSection, usePersistentState } from "@/lib/suite/store"
import { downloadSectionReport } from "@/lib/suite/report"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"
import UserProfileSetup from "./user-profile-setup"
import EFEMatrix from "./matrices/efe-matrix"
import IFEMatrix from "./matrices/ife-matrix"
import CPMMatrix from "./matrices/cpm-matrix"
import ResultsAnalysis from "./results-analysis"
import { buildSection, cpmScores, efeScore, ifeScore, type MatrixData, type MatrixKey } from "../lib/sections"

export type SAView = "hub" | MatrixKey | "results"
interface Profile { username: string; companyName: string; industry: string }

const BASE = "/sim/strategic-analysis"
const ORDER = ["efe", "ife", "cpm", "ai"]
const TABS: { key: SAView; label: string; long: string; blurb: string }[] = [
  { key: "efe", label: "EFE", long: "External Factor Evaluation", blurb: "Opportunities and threats in the environment, weighted and rated." },
  { key: "ife", label: "IFE", long: "Internal Factor Evaluation", blurb: "Strengths and weaknesses inside the firm, weighted and rated." },
  { key: "cpm", label: "CPM", long: "Competitive Profile Matrix", blurb: "Your firm against rivals on the critical success factors." },
  { key: "results", label: "Results", long: "Results & recommendations", blurb: "IE position, CPM ranking and AI strategy advice from all three." },
]
const NEXT: Record<MatrixKey, string> = { efe: `${BASE}/ife`, ife: `${BASE}/cpm`, cpm: `${BASE}/results` }

function saveSection(key: MatrixKey, data: MatrixData, company: string) {
  const sec = buildSection(key, data, company)
  if (sec) reportSection("strategic-analysis", sec, ORDER)
  return !!sec
}

function PagePdf({ k, data, company }: { k: MatrixKey; data: MatrixData; company: string }) {
  const [busy, setBusy] = useState(false)
  const has = !!data[k]
  return (
    <button
      type="button"
      disabled={!has || busy}
      onClick={async () => {
        setBusy(true)
        try {
          if (saveSection(k, data, company)) await downloadSectionReport("strategic-analysis", k)
        } finally {
          setBusy(false)
        }
      }}
      className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:brightness-110 disabled:opacity-50"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
      Download {k.toUpperCase()} PDF
    </button>
  )
}

export default function SAPage({ view }: { view: SAView }) {
  const router = useRouter()
  const [profile, setProfile, , pReady] = usePersistentState<Profile | null>("strategic-analysis:profile", null)
  const [data, setData, , dReady] = usePersistentState<MatrixData>("strategic-analysis:data", {})

  if (!pReady || !dReady) return <div className="p-10 text-center text-sm text-muted-foreground">Loading…</div>
  if (!profile) return <UserProfileSetup onComplete={setProfile} />

  const company = profile.companyName
  const update = (k: MatrixKey) => (v: any) => setData((p) => ({ ...p, [k]: v }))
  const complete = (k: MatrixKey) => (v: any) => {
    const next = { ...data, [k]: v }
    setData(next)
    saveSection(k, next, company)
    router.push(NEXT[k])
  }
  const restart = () => {
    if (!window.confirm("Start a new analysis? Your EFE, IFE and CPM entries will be cleared.")) return
    ;["profile", "step", "data", "case-seed"].forEach((k) => localStorage.removeItem(`stratsim:state:strategic-analysis:${k}`))
    clearResult("strategic-analysis")
    window.location.assign(BASE)
  }

  const done: Record<string, boolean> = { efe: !!data.efe, ife: !!data.ife, cpm: !!data.cpm, results: !!(data.efe && data.ife && data.cpm) }
  const score: Record<string, string> = {
    efe: data.efe ? efeScore(data).toFixed(2) : "",
    ife: data.ife ? ifeScore(data).toFixed(2) : "",
    cpm: data.cpm ? (() => { const s = cpmScores(data); const c = data.cpm!.companies[0]; return c ? `${c.name} ${(s[c.id] ?? 0).toFixed(2)}` : "" })() : "",
    results: "",
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/40 p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <Link href={BASE} className="text-xs font-semibold uppercase tracking-[0.14em] text-primary hover:underline">Strategic Position Analyzer</Link>
            <h1 className="mt-1 text-3xl font-bold text-foreground md:text-4xl">{company}</h1>
            <p className="text-muted-foreground">Strategic analysis for the {profile.industry} industry</p>
          </div>
          <button onClick={restart} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs text-foreground/80 hover:bg-muted">
            <RotateCcw className="h-3.5 w-3.5" /> New analysis
          </button>
        </div>

        {/* Tabs: every matrix opens on its own page */}
        <nav className="mb-6 flex flex-wrap gap-2" aria-label="Analyzer pages">
          <Link href={BASE} className={cn("rounded-lg border px-4 py-2 text-sm font-semibold transition", view === "hub" ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted")}>Overview</Link>
          {TABS.map((t) => (
            <Link key={t.key} href={`${BASE}/${t.key}`} className={cn("inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-sm font-semibold transition", view === t.key ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:bg-muted")}>
              {done[t.key] ? <CheckCircle2 className={cn("h-4 w-4", view === t.key ? "" : "text-emerald-600")} /> : <Circle className="h-4 w-4 opacity-40" />}
              {t.label}
            </Link>
          ))}
        </nav>

        {view === "hub" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {TABS.map((t) => (
              <Card key={t.key} className="flex flex-col justify-between gap-4 border-border bg-card p-6">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">{t.label}</span>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", done[t.key] ? "bg-emerald-50 text-emerald-700" : "bg-muted text-muted-foreground")}>
                      {done[t.key] ? (score[t.key] ? `Saved · ${score[t.key]}` : "Ready") : t.key === "results" ? "Needs all three" : "Not started"}
                    </span>
                  </div>
                  <h2 className="mt-1 text-xl font-bold">{t.long}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">{t.blurb}</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={`${BASE}/${t.key}`} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-muted">
                    Open {t.label} <ArrowRight className="h-4 w-4" />
                  </Link>
                  {t.key !== "results" && <PagePdf k={t.key as MatrixKey} data={data} company={company} />}
                </div>
              </Card>
            ))}
          </div>
        )}

        {(view === "efe" || view === "ife" || view === "cpm") && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
              <p className="text-sm text-muted-foreground">Your entries save as you type. The PDF covers this matrix only.</p>
              <PagePdf k={view} data={data} company={company} />
            </div>
            <Card className="border-border bg-card shadow-2xl">
              <div className="p-6 md:p-8">
                {view === "efe" && <EFEMatrix key="efe" initial={data.efe} onChange={update("efe")} onComplete={complete("efe")} nextLabel="Save EFE and open IFE ✓" />}
                {view === "ife" && <IFEMatrix key="ife" initial={data.ife} onChange={update("ife")} onComplete={complete("ife")} nextLabel="Save IFE and open CPM ✓" />}
                {view === "cpm" && <CPMMatrix key="cpm" initial={data.cpm} onChange={update("cpm")} onComplete={complete("cpm")} nextLabel="Save CPM and view results ✓" />}
              </div>
            </Card>
          </>
        )}

        {view === "results" && (
          done.results ? (
            <Card className="border-border bg-card shadow-2xl">
              <div className="p-6 md:p-8">
                <ResultsAnalysis userProfile={profile} matrixData={data as any} />
              </div>
            </Card>
          ) : (
            <Card className="border-border bg-card p-8 text-center">
              <h2 className="text-xl font-bold">Results need all three matrices</h2>
              <p className="mt-1 text-sm text-muted-foreground">Still to do:</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {(["efe", "ife", "cpm"] as const).filter((k) => !data[k]).map((k) => (
                  <Link key={k} href={`${BASE}/${k}`} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">Open {k.toUpperCase()}</Link>
                ))}
              </div>
            </Card>
          )
        )}

        <p className="mt-8 text-center text-xs text-muted-foreground">
          Designed by <span className="font-semibold text-primary">Dr. Kamran Hameed</span> & <span className="font-semibold text-primary">Mr. Aly Raza Syed</span>
        </p>
      </div>
    </div>
  )
}
