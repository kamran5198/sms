"use client"

import Link from "next/link"
import { useState } from "react"
import { ArrowLeft, ArrowRight, Check, FileDown, LayoutDashboard, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { MODULES, getModule, neighbours, type ModuleId } from "@/lib/suite/modules"
import { useSuite } from "@/lib/suite/store"
import { downloadModuleReport } from "@/lib/suite/report"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { Brand } from "./brand"
import { ModuleIcon } from "./module-icon"
import { SuiteGate } from "./gate"

export function ScoreChip({ score, className }: { score?: number; className?: string }) {
  if (typeof score !== "number") return null
  const tone = score >= 70 ? "bg-emerald-500/15 text-emerald-300 ring-emerald-400/30" : score >= 45 ? "bg-amber-500/15 text-amber-200 ring-amber-400/30" : "bg-rose-500/15 text-rose-200 ring-rose-400/30"
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums ring-1", tone, className)}>{Math.round(score)}/100</span>
}

function JourneyRail({ current }: { current: ModuleId }) {
  const { results } = useSuite()
  return (
    <div className="flex items-center gap-1.5">
      {MODULES.map((m, i) => {
        const r = results[m.id]
        const active = m.id === current
        return (
          <div key={m.id} className="flex items-center gap-1.5">
            <Tooltip>
              <TooltipTrigger asChild>
                <Link
                  href={`/sim/${m.id}`}
                  aria-label={m.title}
                  className={cn(
                    "grid h-7 w-7 place-items-center rounded-full text-[11px] font-semibold ring-1 transition-all",
                    active
                      ? "bg-gold text-ink ring-gold scale-110"
                      : r?.status === "completed"
                        ? "bg-emerald-500/20 text-emerald-200 ring-emerald-400/40 hover:bg-emerald-500/30"
                        : "bg-white/5 text-white/60 ring-white/15 hover:bg-white/10 hover:text-white",
                  )}
                >
                  {r?.status === "completed" && !active ? <Check className="h-3.5 w-3.5" /> : m.order}
                </Link>
              </TooltipTrigger>
              <TooltipContent side="bottom">
                <div className="text-xs font-semibold">{m.title}</div>
                <div className="text-[11px] text-muted-foreground">{m.stage}</div>
              </TooltipContent>
            </Tooltip>
            {i < MODULES.length - 1 && <span className="hidden h-px w-3 bg-white/15 lg:block" />}
          </div>
        )
      })}
    </div>
  )
}

export function ModuleShell({ id, children }: { id: ModuleId; children: React.ReactNode }) {
  const mod = getModule(id)!
  const { prev, next } = neighbours(id)
  const { results } = useSuite()
  const result = results[id]
  const [busy, setBusy] = useState(false)

  const exportPdf = async () => {
    setBusy(true)
    try {
      const ok = await downloadModuleReport(id)
      if (!ok) toast.info("Nothing to report yet", { description: "Complete the simulation first; your results are saved automatically." })
    } finally {
      setBusy(false)
    }
  }

  return (
    <SuiteGate>
      <div className="min-h-screen bg-background">
        <header className="no-print sticky top-0 z-40 border-b border-white/10 bg-ink text-white">
          <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 py-2.5 sm:px-6">
            <div className="hidden md:block">
              <Brand light />
            </div>
            <div className="hidden h-8 w-px bg-white/10 md:block" />
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 ring-1 ring-white/15">
                <ModuleIcon name={mod.icon} className="h-[18px] w-[18px] text-gold" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">
                  Module {mod.order} · {mod.stage}
                </div>
                <div className="truncate font-display text-[15px] font-semibold sm:text-base">{mod.title}</div>
              </div>
              <ScoreChip score={result?.score} className="hidden sm:inline-block" />
            </div>
            <div className="hidden xl:block">
              <JourneyRail current={id} />
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={exportPdf}
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-white/80 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                title="Download this module's PDF report"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
                <span className="hidden sm:inline">Report</span>
              </button>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3 py-2 text-sm font-semibold text-ink transition hover:brightness-110"
              >
                <LayoutDashboard className="h-4 w-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            </div>
          </div>
        </header>

        <div className={cn(mod.dark && "dark", "bg-background text-foreground")}>
          <div className="min-h-[calc(100vh-57px)]">{children}</div>

          <nav className="no-print border-t border-border bg-card/60">
            <div className="mx-auto grid max-w-[1400px] gap-3 px-4 py-6 sm:grid-cols-2 sm:px-6">
              {prev ? (
                <Link href={`/sim/${prev.id}`} className="group rounded-xl border border-border bg-card p-4 transition hover:border-primary/40 hover:shadow-card">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <ArrowLeft className="h-3.5 w-3.5 transition group-hover:-translate-x-0.5" /> Previous · Module {prev.order}
                  </div>
                  <div className="mt-1 font-display font-semibold">{prev.title}</div>
                </Link>
              ) : (
                <Link href="/dashboard" className="group rounded-xl border border-border bg-card p-4 transition hover:border-primary/40">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground"><ArrowLeft className="h-3.5 w-3.5" /> Back</div>
                  <div className="mt-1 font-display font-semibold">Strategy dashboard</div>
                </Link>
              )}
              {next ? (
                <Link href={`/sim/${next.id}`} className="group rounded-xl border border-border bg-card p-4 text-right transition hover:border-primary/40 hover:shadow-card">
                  <div className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
                    Next · Module {next.order} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </div>
                  <div className="mt-1 font-display font-semibold">{next.title}</div>
                </Link>
              ) : (
                <Link href="/dashboard" className="group rounded-xl border border-primary/30 bg-primary/5 p-4 text-right transition hover:bg-primary/10">
                  <div className="flex items-center justify-end gap-1.5 text-xs text-muted-foreground">
                    Finish <ArrowRight className="h-3.5 w-3.5" />
                  </div>
                  <div className="mt-1 font-display font-semibold">See your strategic profile</div>
                </Link>
              )}
            </div>
          </nav>
        </div>
      </div>
    </SuiteGate>
  )
}
