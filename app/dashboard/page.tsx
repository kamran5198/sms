"use client"

import Link from "next/link"
import { useMemo, useState } from "react"
import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer, Tooltip as RTooltip } from "recharts"
import { ArrowRight, BookOpen, CheckCircle2, CircleDashed, FileDown, Loader2, LogOut, PlayCircle, RotateCcw, Sparkles, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { MODULES, SUITE } from "@/lib/suite/modules"
import { clearResult, saveSynthesis, signOut, useSuite } from "@/lib/suite/store"
import { askAI, sourceLabel } from "@/lib/suite/ai"
import { downloadSuiteReport } from "@/lib/suite/report"
import { Brand } from "@/components/suite/brand"
import { ModuleIcon } from "@/components/suite/module-icon"
import { SuiteGate } from "@/components/suite/gate"
import { Markdown } from "@/components/suite/markdown"
import { cn } from "@/lib/utils"

function Ring({ value, size = 132 }: { value: number | null; size?: number }) {
  const r = size / 2 - 9
  const c = 2 * Math.PI * r
  const v = value ?? 0
  return (
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.12)" strokeWidth="9" fill="none" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="url(#g)"
        strokeWidth="9"
        strokeLinecap="round"
        fill="none"
        strokeDasharray={c}
        strokeDashoffset={c - (c * v) / 100}
        style={{ transition: "stroke-dashoffset 1s ease" }}
      />
      <defs>
        <linearGradient id="g" x1="0" x2="1">
          <stop offset="0" stopColor="#d69e2e" />
          <stop offset="1" stopColor="#fde68a" />
        </linearGradient>
      </defs>
    </svg>
  )
}

const tone = (s?: number) =>
  s == null ? "text-muted-foreground" : s >= 70 ? "text-emerald-600" : s >= 45 ? "text-amber-600" : "text-rose-600"

export default function Dashboard() {
  return (
    <SuiteGate>
      <DashboardInner />
    </SuiteGate>
  )
}

function DashboardInner() {
  const { participant, results, synthesis } = useSuite()
  const [pdfBusy, setPdfBusy] = useState(false)
  const [memoBusy, setMemoBusy] = useState(false)

  const rows = MODULES.map((m) => ({ m, r: results[m.id] }))
  const scores = rows.filter((x) => typeof x.r?.score === "number").map((x) => x.r!.score!)
  const index = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null
  const completed = rows.filter((x) => x.r?.status === "completed").length
  const nextUp = rows.find((x) => x.r?.status !== "completed")?.m
  const radar = useMemo(() => rows.map(({ m, r }) => ({ module: m.short, score: Math.round(r?.score ?? 0) })), [results]) // eslint-disable-line react-hooks/exhaustive-deps

  const memo = async () => {
    const done = rows.filter((x) => x.r)
    if (done.length < 2) return toast.info("Complete at least two simulations first", { description: "The board memo connects results across modules." })
    setMemoBusy(true)
    const a = await askAI({
      task: "synthesis",
      payload: {
        participant,
        results: done.map(({ m, r }) => ({ title: m.title, stage: m.stage, scoreLabel: m.scoreLabel, score: r!.score, headline: r!.headline, highlights: r!.highlights?.slice(0, 5) })),
      },
    })
    saveSynthesis(a.text, a.source)
    setMemoBusy(false)
    toast.success("Board memo ready", { description: `Written by ${sourceLabel(a.source)}.` })
  }

  const pdf = async () => {
    setPdfBusy(true)
    try {
      await downloadSuiteReport()
      toast.success("Your strategic profile PDF is downloading")
    } catch (e) {
      console.error(e)
      toast.error("Could not build the PDF")
    } finally {
      setPdfBusy(false)
    }
  }

  const resetAll = () => {
    if (window.confirm("Delete all your results and simulation progress on this device? This cannot be undone.")) {
      signOut(true)
    }
  }

  return (
    <main className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(50%_80%_at_85%_0%,hsl(226_76%_40%/.5),transparent),radial-gradient(30%_60%_at_0%_100%,hsl(41_78%_52%/.15),transparent)]" />
        <div className="relative mx-auto max-w-[1400px] px-4 pb-10 pt-4 sm:px-6">
          <div className="flex items-center justify-between gap-3">
            <Brand light />
            <div className="flex items-center gap-2">
              <div className="hidden text-right text-sm sm:block">
                <div className="font-semibold">{participant?.name}</div>
                <div className="text-xs text-white/60">
                  {participant?.role ? `${participant.role}, ` : ""}
                  {participant?.organisation}
                </div>
              </div>
              <button onClick={() => signOut(false)} className="rounded-lg p-2 text-white/70 ring-1 ring-white/15 hover:bg-white/10 hover:text-white" title="Sign out">
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">Strategy command centre</div>
              <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
                {completed === 0 ? `Welcome, ${participant?.name.split(" ")[0]}.` : completed === MODULES.length ? "Your strategic picture is complete." : "Your strategy is taking shape."}
              </h1>
              <p className="mt-3 max-w-2xl text-white/70">{SUITE.tagline}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                {nextUp && (
                  <Link href={`/sim/${nextUp.id}`} className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 font-semibold text-ink transition hover:brightness-110">
                    <PlayCircle className="h-5 w-5" /> {completed === 0 ? "Start with" : "Continue:"} {nextUp.title}
                  </Link>
                )}
                <Link href="/cases" className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-semibold ring-1 ring-white/20 transition hover:bg-white/15">
                  <BookOpen className="h-5 w-5" /> Case library
                </Link>
                <button onClick={pdf} disabled={pdfBusy} className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-5 py-3 font-semibold ring-1 ring-white/20 transition hover:bg-white/15 disabled:opacity-60">
                  {pdfBusy ? <Loader2 className="h-5 w-5 animate-spin" /> : <FileDown className="h-5 w-5" />} Download full PDF report
                </button>
              </div>
            </div>

            <div className="flex items-center gap-6 rounded-2xl bg-white/5 p-5 ring-1 ring-white/10">
              <div className="relative">
                <Ring value={index} />
                <div className="absolute inset-0 grid place-items-center text-center">
                  <div>
                    <div className="font-display text-4xl font-semibold tabular-nums">{index ?? "-"}</div>
                    <div className="text-[9px] uppercase tracking-[0.12em] text-white/60">Strategy index</div>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <div>
                  <div className="font-display text-2xl font-semibold tabular-nums">
                    {completed}
                    <span className="text-white/40">/{MODULES.length}</span>
                  </div>
                  <div className="text-xs text-white/60">simulations completed</div>
                </div>
                <div className="h-1.5 w-40 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gold transition-all" style={{ width: `${(completed / MODULES.length) * 100}%` }} />
                </div>
                <div className="text-xs text-white/60">{rows.reduce((n, x) => n + (x.r?.ai ? 1 : 0) + (x.r?.sections?.filter((s) => s.ai).length ?? 0), 0)} AI analyses on file</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1400px] gap-6 px-4 py-8 sm:px-6 xl:grid-cols-[1fr_420px]">
        <section>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">The journey</h2>
              <p className="text-sm text-muted-foreground">Work in order, or jump to any module. Progress saves automatically.</p>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {rows.map(({ m, r }) => (
              <div key={m.id} className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-card transition hover:-translate-y-0.5 hover:shadow-elevated">
                <div className="h-1.5" style={{ background: `linear-gradient(90deg, hsl(${m.hue} 70% 45%), hsl(${m.hue} 70% 65%))` }} />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-white" style={{ background: `linear-gradient(140deg, hsl(${m.hue} 70% 45%), hsl(${m.hue} 70% 28%))` }}>
                        <ModuleIcon name={m.icon} className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                          {m.order} · {m.stage}
                        </div>
                        <div className="font-display text-lg font-semibold leading-tight">{m.title}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      {typeof r?.score === "number" ? (
                        <>
                          <div className={cn("font-display text-2xl font-semibold tabular-nums", tone(r.score))}>{Math.round(r.score)}</div>
                          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{m.scoreLabel}</div>
                        </>
                      ) : r ? (
                        <CircleDashed className="h-5 w-5 text-amber-500" />
                      ) : null}
                    </div>
                  </div>
                  <p className="mt-3 flex-1 text-sm text-muted-foreground">{r ? r.headline : m.question}</p>
                  <div className="mt-4 flex items-center justify-between gap-2">
                    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", r?.status === "completed" ? "text-emerald-600" : r ? "text-amber-600" : "text-muted-foreground")}>
                      {r?.status === "completed" ? <CheckCircle2 className="h-4 w-4" /> : <CircleDashed className="h-4 w-4" />}
                      {r?.status === "completed" ? "Completed" : r ? "In progress" : `~${m.minutes} min`}
                    </span>
                    <div className="flex items-center gap-1">
                      {r && (
                        <button
                          onClick={() => window.confirm(`Remove your saved ${m.short} result from the dashboard?`) && clearResult(m.id)}
                          className="rounded-lg p-2 text-muted-foreground opacity-0 transition hover:bg-muted hover:text-foreground group-hover:opacity-100"
                          title="Remove this result"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      <Link href={`/sim/${m.id}`} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-sm font-semibold text-primary-foreground transition hover:brightness-110">
                        {r?.status === "completed" ? "Review" : r ? "Continue" : "Start"} <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="space-y-6">
          <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
            <h3 className="font-display text-lg font-semibold">Strategic profile</h3>
            <p className="text-xs text-muted-foreground">Each axis is one simulation's score out of 100.</p>
            <div className="mt-2 h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radar} outerRadius="72%">
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="module" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                  <RTooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--border)", fontSize: 12 }} />
                  <Radar isAnimationActive={false} dataKey="score" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            <div className="flex items-center justify-between gap-3 border-b border-border bg-gradient-to-r from-primary/10 to-secondary/10 px-5 py-4">
              <div>
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold">
                  <Sparkles className="h-4 w-4 text-secondary" /> Board memo
                </h3>
                <p className="text-xs text-muted-foreground">AI connects every result into one strategy.</p>
              </div>
              <button onClick={memo} disabled={memoBusy} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-secondary px-3 py-2 text-sm font-semibold text-secondary-foreground transition hover:brightness-110 disabled:opacity-60">
                {memoBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : synthesis ? <RotateCcw className="h-4 w-4" /> : <Sparkles className="h-4 w-4" />}
                {synthesis ? "Refresh" : "Write memo"}
              </button>
            </div>
            <div className="max-h-[520px] overflow-auto px-5 py-4">
              {synthesis ? (
                <>
                  <Markdown>{synthesis.text}</Markdown>
                  <div className="mt-3 text-[11px] text-muted-foreground">
                    {sourceLabel(synthesis.source)} · {new Date(synthesis.at).toLocaleString()}
                  </div>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Once you have finished two or more simulations, the memo shows where your results agree, where they pull against each other, and gives you a 90-day plan.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 text-sm shadow-card">
            <h3 className="font-display text-lg font-semibold">Your data</h3>
            <p className="mt-1 text-muted-foreground">Results are stored only in this browser. Download the PDF to keep or submit them.</p>
            <button onClick={resetAll} className="mt-3 inline-flex items-center gap-1.5 text-rose-600 hover:underline">
              <Trash2 className="h-4 w-4" /> Delete all my progress
            </button>
          </div>
        </aside>
      </div>
      <footer className="border-t border-border py-6 text-center text-xs text-muted-foreground">{SUITE.creditLong}</footer>
    </main>
  )
}
