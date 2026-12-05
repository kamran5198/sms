"use client"

import { useEffect, useMemo, useState } from "react"
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Dices,
  Globe2,
  Handshake,
  Lightbulb,
  Loader2,
  Plus,
  RotateCcw,
  Sparkles,
  Swords,
  Trash2,
  Users,
} from "lucide-react"
import { attachSectionAI, clearResult, reportResult, usePersistentState, useSuite } from "@/lib/suite/store"
import { askAI, sourceLabel } from "@/lib/suite/ai"
import { Markdown } from "@/components/suite/markdown"
import { SectionPdfButton, SectionStrip } from "@/components/suite/report-menu"
import { cn } from "@/lib/utils"
import { CS, EMPTY_STATE, analysisQuality, coverage, optionEvidence, simulate, uid, type CId, type FiveCState, type Finding } from "./data"

const ICON: Record<string, any> = { Users, Globe2, Building2, Handshake, Swords }
const STAGES = ["Brief", "Analyse the 5Cs", "Synthesis", "Decide & simulate", "Debrief"] as const

const Pill = ({ children, className }: { children: React.ReactNode; className?: string }) => (
  <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold", className)}>{children}</span>
)

function Scale({ value, onChange, label, max = 5 }: { value: number; onChange: (v: number) => void; label: string; max?: number }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-[72px] text-[11px] text-muted-foreground">{label}</span>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          aria-label={`${label} ${n}`}
          onClick={() => onChange(n)}
          className={cn(
            "h-6 w-6 rounded-md text-[11px] font-semibold ring-1 transition",
            n <= value ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-muted-foreground ring-border hover:bg-muted",
          )}
        >
          {n}
        </button>
      ))}
    </div>
  )
}

function EffectToggle({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  const opts = [
    { v: -1, t: "Hurts", c: "bg-rose-600 text-white ring-rose-600" },
    { v: 0, t: "Neutral", c: "bg-muted text-foreground ring-border" },
    { v: 1, t: "Helps", c: "bg-emerald-600 text-white ring-emerald-600" },
  ]
  return (
    <div className="flex items-center gap-1">
      <span className="w-6 text-[11px] font-bold text-muted-foreground">{label}</span>
      {opts.map((o) => (
        <button
          key={o.v}
          type="button"
          onClick={() => onChange(o.v)}
          className={cn("rounded-md px-2 py-1 text-[11px] font-semibold ring-1 transition", value === o.v ? o.c : "bg-card text-muted-foreground ring-border hover:bg-muted")}
        >
          {o.t}
        </button>
      ))}
    </div>
  )
}

export default function FiveC() {
  const [s, setS, , ready] = usePersistentState<FiveCState>("five-c:state", EMPTY_STATE)
  const [stage, setStage] = usePersistentState("five-c:stage", 0)
  const [tab, setTab] = usePersistentState<CId>("five-c:tab", "customers")
  const [draft, setDraft] = useState({ text: "", evidence: "" })
  const [busy, setBusy] = useState(false)
  const saved = useSuite().results["five-c"]
  const aiSec = saved?.sections?.find((x) => x.id === "ai")

  const up = (p: Partial<FiveCState>) => setS((prev) => ({ ...prev, ...p, sim: p.sim ?? (p.findings || p.options || p.favourability ? undefined : prev.sim) }))
  const upFinding = (id: string, p: Partial<Finding>) => up({ findings: s.findings.map((f) => (f.id === id ? { ...f, ...p } : f)) })

  const ev = useMemo(() => s.options.map((o) => ({ o, ...optionEvidence(s.findings, o.id) })), [s.findings, s.options])
  const quality = useMemo(() => analysisQuality(s), [s])
  const cov = coverage(s.findings)
  const C = CS.find((c) => c.id === tab)!
  const cur = s.findings.filter((f) => f.c === tab)
  const money = (n: number) => `${s.currency} ${Math.round(n).toLocaleString()}`

  /* ------------------------------------------------------------ report */
  useEffect(() => {
    if (!ready || !s.findings.length) return
    const opt = (id: string) => s.options.find((o) => o.id === id)?.name ?? id
    const effectStr = (f: Finding) => s.options.map((o) => `${o.id}:${f.effect[o.id] === 1 ? "+" : f.effect[o.id] === -1 ? "-" : "0"}`).join(" ")
    const chosen = s.choice ? s.options.find((o) => o.id === s.choice) : undefined
    const best = [...ev].sort((a, b) => b.index - a.index)[0]
    reportResult("five-c", {
      status: s.choice && s.sim ? "completed" : "in-progress",
      score: quality.score,
      headline: chosen
        ? `${s.company || "The company"} chose "${chosen.name}" (evidence index ${ev.find((e) => e.o.id === chosen.id)?.index}). ${best.o.id === chosen.id ? "This is the option the evidence favours most." : `The evidence favours "${best.o.name}" more.`}`
        : `${s.findings.length} findings across ${cov.filter((x) => x.n > 0).length} of 5 Cs; no decision yet.`,
      metrics: [
        { label: "Situation analysis quality (0-100)", value: quality.score },
        { label: "Findings", value: s.findings.length },
        { label: "Cs with 3+ findings", value: `${cov.filter((x) => x.n >= 3).length} of 5` },
        { label: "Average evidence confidence", value: `${(quality.conf * 5).toFixed(1)} / 5` },
        ...(chosen ? [{ label: "Decision", value: chosen.name }] : []),
        ...(s.sim ? [{ label: "Median year-1 revenue (simulated)", value: money(s.sim.p50) }, { label: "Chance of recovering the investment", value: `${s.sim.breakEvenProb}%` }] : []),
      ],
      highlights: [
        ...CS.map((c) => `${c.name}: favourability ${s.favourability[c.id] ?? "not rated"}/10, ${s.findings.filter((f) => f.c === c.id).length} finding(s).`),
        ...(s.rationale ? [`Rationale: ${s.rationale}`] : []),
      ],
      keepSections: ["ai"],
      sections: [
        ...CS.filter((c) => s.findings.some((f) => f.c === c.id)).map((c) => {
          const fs = s.findings.filter((f) => f.c === c.id)
          return {
            id: c.id,
            title: `${c.name} analysis`,
            headline: `${fs.length} finding(s). Favourability for the decision: ${s.favourability[c.id] ?? "not rated"}/10.`,
            metrics: [
              { label: "Lens", value: c.lens },
              { label: "Average importance", value: (fs.reduce((a, f) => a + f.importance, 0) / fs.length).toFixed(1) },
              { label: "Average confidence", value: (fs.reduce((a, f) => a + f.confidence, 0) / fs.length).toFixed(1) },
            ],
            tables: [
              {
                title: `${c.name}: findings`,
                columns: ["Finding", "Evidence", "Imp.", "Conf.", "Effect on options"],
                rows: fs.map((f) => [f.text, f.evidence || "-", f.importance, f.confidence, effectStr(f)]),
              },
            ],
          }
        }),
        {
          id: "synthesis",
          title: "5C synthesis",
          headline: `Average favourability ${(CS.reduce((a, c) => a + (s.favourability[c.id] ?? 5), 0) / 5).toFixed(1)}/10 across the five Cs.`,
          tables: [
            { title: "Favourability by C", columns: ["C", "Findings", "Favourability (0-10)"], rows: CS.map((c) => [c.name, s.findings.filter((f) => f.c === c.id).length, s.favourability[c.id] ?? "-"]) },
            {
              title: "Most important findings",
              columns: ["C", "Finding", "Weight (imp. x conf.)"],
              rows: [...s.findings]
                .sort((a, b) => b.importance * b.confidence - a.importance * a.confidence)
                .slice(0, 6)
                .map((f) => [CS.find((c) => c.id === f.c)!.name, f.text, f.importance * f.confidence]),
            },
          ],
        },
        ...(s.choice
          ? [
              {
                id: "decision",
                title: "Decision and launch simulation",
                headline: `Chosen: ${opt(s.choice)}.${s.sim ? ` Simulated year-1 revenue: P10 ${money(s.sim.p10)}, median ${money(s.sim.p50)}, P90 ${money(s.sim.p90)}.` : ""}`,
                metrics: s.sim
                  ? [
                      { label: "Runs", value: s.sim.runs.toLocaleString() },
                      { label: "Chance of recovering the investment in year 1", value: `${s.sim.breakEvenProb}%` },
                      { label: "Median ROI, year 1", value: `${s.sim.roiMedian}%` },
                      { label: "Runs hit by a competitor response", value: `${s.sim.competitorHitProb}%` },
                      { label: "Why the range is this wide", value: s.sim.spreadNote },
                    ]
                  : [],
                highlights: s.rationale ? [`Rationale: ${s.rationale}`] : [],
                tables: [
                  {
                    title: "Options and weighted evidence",
                    columns: ["Option", "Potential", "Investment", "Evidence index", "Helps", "Hurts"],
                    rows: ev.map((e) => [e.o.name, money(e.o.potential), money(e.o.investment), e.index, e.support, e.against]),
                  },
                ],
              },
            ]
          : []),
      ],
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [s, ready])

  const addFinding = () => {
    if (!draft.text.trim()) return
    up({ findings: [...s.findings, { id: uid(), c: tab, text: draft.text.trim(), evidence: draft.evidence.trim(), importance: 3, confidence: 3, effect: {} }] })
    setDraft({ text: "", evidence: "" })
  }

  const runSim = () => {
    if (!s.choice) return
    up({ sim: simulate(s, s.choice) })
  }

  const runAI = async () => {
    setBusy(true)
    const a = await askAI({
      task: "five-c",
      payload: {
        company: s.company,
        decision: s.decision,
        currency: s.currency,
        findings: s.findings.map((f) => ({ c: f.c, text: f.text, importance: f.importance, confidence: f.confidence, effect: f.effect })),
        options: ev.map((e) => ({ id: e.o.id, name: e.o.name, potential: e.o.potential, investment: e.o.investment, index: e.index })),
        favourability: s.favourability,
        choice: s.choice,
        rationale: s.rationale,
        sim: s.sim,
        quality: quality.score,
      },
    })
    attachSectionAI("five-c", "ai", "AI marketing memo", a.text, a.source)
    setBusy(false)
  }

  const reset = () => {
    if (!window.confirm("Clear this 5C analysis and start again?")) return
    setS(EMPTY_STATE)
    setStage(0)
    clearResult("five-c")
  }

  /* --------------------------------------------------------------- UI */
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">Marketing situation analysis</div>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight sm:text-4xl">5C Analysis Simulator</h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">
            Customers, Context, Company, Collaborators and Competitors. Gather evidence, weigh it, choose a marketing move, then see how the market might respond.
          </p>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 shadow-card">
          <div className="text-right">
            <div className="font-display text-3xl font-semibold tabular-nums text-primary">{s.findings.length ? quality.score : "-"}</div>
            <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Analysis quality</div>
          </div>
          <button onClick={reset} className="rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground" title="Start again">
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* stage rail */}
      <div className="mt-6 grid grid-cols-5 gap-1.5 rounded-2xl border border-border bg-card p-1.5 shadow-card">
        {STAGES.map((t, i) => (
          <button
            key={t}
            onClick={() => setStage(i)}
            className={cn(
              "rounded-xl px-2 py-2.5 text-center text-xs font-semibold transition sm:text-sm",
              stage === i ? "bg-primary text-primary-foreground shadow-card" : i < stage ? "text-primary hover:bg-muted" : "text-muted-foreground hover:bg-muted",
            )}
          >
            <span className="mr-1 hidden opacity-70 sm:inline">{i + 1}.</span>
            {t}
          </button>
        ))}
      </div>

      {/* ---------------- 1. BRIEF */}
      {stage === 0 && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold">The decision on the table</h2>
            <p className="mt-1 text-sm text-muted-foreground">Load the case from the bar above, or set up your own company and options.</p>
            <div className="mt-4 grid gap-3">
              <label className="text-sm font-medium">
                Company
                <input value={s.company} onChange={(e) => up({ company: e.target.value })} placeholder="e.g. Zaiqa Foods" className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
              </label>
              <label className="text-sm font-medium">
                Marketing decision
                <textarea value={s.decision} onChange={(e) => up({ decision: e.target.value })} rows={2} placeholder="e.g. Which growth move should we fund next year?" className="mt-1 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
              </label>
              <label className="text-sm font-medium">
                Currency unit
                <input value={s.currency} onChange={(e) => up({ currency: e.target.value })} className="mt-1 w-40 rounded-lg border border-input bg-background px-3 py-2 text-sm" />
              </label>
            </div>
            <h3 className="mt-6 font-semibold">Options you are choosing between</h3>
            <div className="mt-2 space-y-3">
              {s.options.map((o, i) => (
                <div key={o.id} className="rounded-xl border border-border bg-muted/30 p-3">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground">{o.id}</span>
                    <input
                      value={o.name}
                      onChange={(e) => up({ options: s.options.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)) })}
                      className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-sm font-medium"
                    />
                  </div>
                  <textarea
                    value={o.description}
                    onChange={(e) => up({ options: s.options.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })}
                    rows={2}
                    placeholder="What exactly would we do?"
                    className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-1.5 text-sm"
                  />
                  <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                    <label>
                      Year-1 revenue potential ({s.currency})
                      <input type="number" min={0} value={o.potential} onChange={(e) => up({ options: s.options.map((x, j) => (j === i ? { ...x, potential: Number(e.target.value) } : x)) })} className="mt-1 w-full rounded-md border border-input bg-background px-2 py-1 text-sm" />
                    </label>
                    <label>
                      Investment ({s.currency})
                      <input type="number" min={0} value={o.investment} onChange={(e) => up({ options: s.options.map((x, j) => (j === i ? { ...x, investment: Number(e.target.value) } : x)) })} className="mt-1 w-full rounded-md border border-input bg-background px-2 py-1 text-sm" />
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <div className="rounded-2xl bg-ink p-6 text-white shadow-elevated">
              <div className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">How the simulator works</div>
              <ol className="mt-3 space-y-2.5 text-sm text-white/80">
                <li><b className="text-white">1. Analyse.</b> Record findings for each C, with the evidence behind them.</li>
                <li><b className="text-white">2. Weigh.</b> Rate each finding's importance and confidence, and say whether it helps or hurts each option.</li>
                <li><b className="text-white">3. Synthesise.</b> Rate how favourable each C is and read the evidence balance.</li>
                <li><b className="text-white">4. Decide.</b> Pick an option and run 2,000 simulated launches. Thin or weak evidence widens the range of outcomes.</li>
                <li><b className="text-white">5. Debrief.</b> Get an AI marketing memo and download PDFs by section.</li>
              </ol>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {CS.map((c) => {
                const I = ICON[c.icon]
                return (
                  <div key={c.id} className="rounded-xl border border-border bg-card p-2.5 text-center shadow-card">
                    <div className="mx-auto grid h-9 w-9 place-items-center rounded-lg text-white" style={{ background: `hsl(${c.hue} 65% 45%)` }}>
                      <I className="h-4 w-4" />
                    </div>
                    <div className="mt-1.5 text-[11px] font-semibold">{c.name}</div>
                  </div>
                )
              })}
            </div>
            <button onClick={() => setStage(1)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-semibold text-primary-foreground hover:brightness-110">
              Start the analysis <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ---------------- 2. ANALYSE */}
      {stage === 1 && (
        <div className="mt-6">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {CS.map((c) => {
              const I = ICON[c.icon]
              const n = cov.find((x) => x.c.id === c.id)!.n
              return (
                <button
                  key={c.id}
                  onClick={() => setTab(c.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition",
                    tab === c.id ? "border-transparent text-white shadow-card" : "border-border bg-card hover:bg-muted",
                  )}
                  style={tab === c.id ? { background: `hsl(${c.hue} 65% 42%)` } : undefined}
                >
                  <I className="h-4 w-4" /> {c.name}
                  <Pill className={tab === c.id ? "bg-white/20" : n >= 3 ? "bg-emerald-100 text-emerald-700" : n ? "bg-amber-100 text-amber-700" : "bg-muted text-muted-foreground"}>{n}</Pill>
                </button>
              )
            })}
          </div>

          <div className="mt-4 grid gap-6 lg:grid-cols-[320px_1fr]">
            <aside className="space-y-4">
              <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                <div className="text-xs font-semibold uppercase tracking-[0.14em]" style={{ color: `hsl(${C.hue} 65% 38%)` }}>
                  {C.short}
                </div>
                <h2 className="mt-1 font-display text-xl font-semibold">{C.name}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{C.lens}</p>
                <div className="mt-4 text-xs font-semibold text-muted-foreground">Questions to answer</div>
                <ul className="mt-2 space-y-2 text-sm">
                  {C.questions.map((q) => (
                    <li key={q} className="flex gap-2">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {q}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-2xl border border-border bg-card p-5 shadow-card">
                <div className="text-sm font-semibold">Add a finding</div>
                <textarea value={draft.text} onChange={(e) => setDraft({ ...draft, text: e.target.value })} rows={3} placeholder={`What did you learn about ${C.name.toLowerCase()}?`} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
                <input value={draft.evidence} onChange={(e) => setDraft({ ...draft, evidence: e.target.value })} placeholder="Evidence or source (survey, interview, report...)" className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm" />
                <button onClick={addFinding} disabled={!draft.text.trim()} className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">
                  <Plus className="h-4 w-4" /> Add finding
                </button>
              </div>
            </aside>

            <section className="space-y-3">
              {cur.length === 0 && (
                <div className="rounded-2xl border border-dashed border-border bg-card/50 p-10 text-center text-sm text-muted-foreground">
                  No {C.name.toLowerCase()} findings yet. Add one on the left, or load the case.
                </div>
              )}
              {cur.map((f) => (
                <div key={f.id} className="rounded-2xl border border-border bg-card p-4 shadow-card">
                  <div className="flex items-start gap-3">
                    <div className="h-full w-1 self-stretch rounded-full" style={{ background: `hsl(${C.hue} 65% 45%)` }} />
                    <div className="min-w-0 flex-1">
                      <textarea value={f.text} onChange={(e) => upFinding(f.id, { text: e.target.value })} rows={2} className="w-full resize-none rounded-md border border-transparent bg-transparent px-1 text-sm font-medium hover:border-border focus:border-input" />
                      <input value={f.evidence} onChange={(e) => upFinding(f.id, { evidence: e.target.value })} placeholder="Evidence / source" className="w-full rounded-md border border-transparent bg-transparent px-1 text-xs text-muted-foreground hover:border-border focus:border-input" />
                      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                        <Scale label="Importance" value={f.importance} onChange={(v) => upFinding(f.id, { importance: v })} />
                        <Scale label="Confidence" value={f.confidence} onChange={(v) => upFinding(f.id, { confidence: v })} />
                      </div>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-border pt-3">
                        {s.options.map((o) => (
                          <EffectToggle key={o.id} label={o.id} value={f.effect[o.id] ?? 0} onChange={(v) => upFinding(f.id, { effect: { ...f.effect, [o.id]: v } })} />
                        ))}
                      </div>
                    </div>
                    <button onClick={() => up({ findings: s.findings.filter((x) => x.id !== f.id) })} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-rose-600" title="Delete finding">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
                <div className="text-xs text-muted-foreground">
                  Options: {s.options.map((o) => `${o.id} = ${o.name}`).join(" · ")}
                </div>
                <div className="flex gap-2">
                  {s.findings.some((f) => f.c === tab) && <SectionPdfButton id="five-c" section={tab} label={`${C.name} PDF`} />}
                  <button
                    onClick={() => {
                      const i = CS.findIndex((c) => c.id === tab)
                      if (i < CS.length - 1) setTab(CS[i + 1].id)
                      else setStage(2)
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground"
                  >
                    {tab === "competitors" ? "Go to synthesis" : `Next: ${CS[CS.findIndex((c) => c.id === tab) + 1]?.name}`} <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      )}

      {/* ---------------- 3. SYNTHESIS */}
      {stage === 2 && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold">How favourable is each C?</h2>
            <p className="text-sm text-muted-foreground">0 = works strongly against the decision, 10 = works strongly for it.</p>
            <div className="mt-4 space-y-4">
              {CS.map((c) => {
                const n = cov.find((x) => x.c.id === c.id)!.n
                return (
                  <div key={c.id}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold">{c.name}</span>
                      <span className="flex items-center gap-2">
                        {n < 2 && <Pill className="bg-amber-100 text-amber-700">thin evidence</Pill>}
                        <span className="w-6 text-right font-display text-lg font-semibold tabular-nums">{s.favourability[c.id] ?? 5}</span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={s.favourability[c.id] ?? 5}
                      onChange={(e) => up({ favourability: { ...s.favourability, [c.id]: Number(e.target.value) } })}
                      className="mt-1 w-full accent-[var(--primary)]"
                      aria-label={`${c.name} favourability`}
                    />
                  </div>
                )
              })}
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <h2 className="font-display text-xl font-semibold">Situation profile</h2>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={CS.map((c) => ({ c: c.name, v: s.favourability[c.id] ?? 5 }))} outerRadius="72%">
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="c" tick={{ fill: "var(--muted-foreground)", fontSize: 12 }} />
                  <PolarRadiusAxis domain={[0, 10]} tick={false} axisLine={false} />
                  <Radar dataKey="v" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.25} strokeWidth={2} isAnimationActive={false} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-xl font-semibold">Evidence balance by option</h2>
              <SectionPdfButton id="five-c" section="synthesis" label="Synthesis PDF" />
            </div>
            <p className="text-sm text-muted-foreground">Each finding counts by importance × confidence. +100 means every weighted finding helps; −100 means every one hurts.</p>
            <div className="mt-3 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ev.map((e) => ({ name: `${e.o.id}: ${e.o.name}`.slice(0, 40), index: e.index }))} layout="vertical" margin={{ left: 10, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                  <XAxis type="number" domain={[-100, 100]} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <YAxis type="category" dataKey="name" width={200} tick={{ fontSize: 11, fill: "var(--foreground)" }} />
                  <ReferenceLine x={0} stroke="var(--muted-foreground)" />
                  <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} />
                  <Bar dataKey="index" radius={4} isAnimationActive={false}>
                    {ev.map((e) => (
                      <Cell key={e.o.id} fill={e.index >= 0 ? "var(--accent)" : "var(--destructive)"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            {s.findings.length > 0 && s.findings.every((f) => !Object.values(f.effect).some((v) => v)) && (
              <p className="mt-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
                None of your findings is tagged as helping or hurting an option yet. Go back to the analysis and tag them, or every option will score zero.
              </p>
            )}
            <div className="mt-4 flex justify-end">
              <button onClick={() => setStage(3)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
                Decide and simulate <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------- 4. DECIDE */}
      {stage === 3 && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 md:grid-cols-3">
            {ev.map((e) => (
              <button
                key={e.o.id}
                onClick={() => up({ choice: e.o.id })}
                className={cn(
                  "rounded-2xl border-2 bg-card p-5 text-left shadow-card transition hover:-translate-y-0.5",
                  s.choice === e.o.id ? "border-primary ring-4 ring-primary/15" : "border-border",
                )}
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-sm font-bold text-primary-foreground">{e.o.id}</span>
                  {s.choice === e.o.id && <CheckCircle2 className="h-5 w-5 text-primary" />}
                </div>
                <div className="mt-2 font-display text-lg font-semibold leading-snug">{e.o.name}</div>
                <p className="mt-1 line-clamp-3 text-sm text-muted-foreground">{e.o.description || "No description."}</p>
                <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-muted/50 p-2">
                    <div className={cn("font-display text-lg font-semibold", e.index >= 0 ? "text-emerald-600" : "text-rose-600")}>{e.index}</div>evidence
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <div className="font-display text-lg font-semibold">{e.o.potential}</div>potential
                  </div>
                  <div className="rounded-lg bg-muted/50 p-2">
                    <div className="font-display text-lg font-semibold">{e.o.investment}</div>invest
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
            <label className="text-sm font-semibold">
              Your rationale: why this option, and what would make you change your mind?
              <textarea value={s.rationale ?? ""} onChange={(e) => setS((p) => ({ ...p, rationale: e.target.value }))} rows={3} className="mt-2 w-full rounded-lg border border-input bg-background px-3 py-2 text-sm font-normal" />
            </label>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button onClick={runSim} disabled={!s.choice} className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 font-semibold text-primary-foreground disabled:opacity-50">
                <Dices className="h-5 w-5" /> Run 2,000 simulated launches
              </button>
              {!s.choice && <span className="text-sm text-muted-foreground">Pick an option first.</span>}
            </div>
          </div>
          {s.sim && s.sim.optionId === s.choice && (
            <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
              <div className="rounded-2xl border border-border bg-card p-6 shadow-card">
                <h2 className="font-display text-xl font-semibold">Year-1 revenue across 2,000 simulated launches</h2>
                <p className="text-sm text-muted-foreground">{s.sim.spreadNote}</p>
                <div className="mt-3 h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={s.sim.hist}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="bucket" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }} interval={1} />
                      <YAxis tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                      <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} formatter={(v) => [`${v} runs`, "Frequency"]} />
                      <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  ["Pessimistic (P10)", money(s.sim.p10)],
                  ["Median (P50)", money(s.sim.p50)],
                  ["Optimistic (P90)", money(s.sim.p90)],
                  ["Chance of recovering the investment in year 1", `${s.sim.breakEvenProb}%`],
                  ["Median year-1 ROI", `${s.sim.roiMedian}%`],
                  ["Runs hit by a competitor response", `${s.sim.competitorHitProb}%`],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-xl border border-border bg-card p-3.5 shadow-card">
                    <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</div>
                    <div className="font-display text-xl font-semibold tabular-nums">{v}</div>
                  </div>
                ))}
                <div className="flex flex-wrap gap-2">
                  <SectionPdfButton id="five-c" section="decision" label="Decision PDF" />
                  <button onClick={() => setStage(4)} className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground">
                    Debrief <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------------- 5. DEBRIEF */}
      {stage === 4 && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              ["Analysis quality", `${quality.score}/100`],
              ["Coverage of the 5Cs", `${Math.round(quality.coverageScore * 100)}%`],
              ["Evidence confidence", `${Math.round(quality.conf * 100)}%`],
              ["Decision follows evidence", s.choice ? `${Math.round(quality.decision * 100)}%` : "-"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-2xl border border-border bg-card p-4 shadow-card">
                <div className="text-[11px] uppercase tracking-wider text-muted-foreground">{k}</div>
                <div className="font-display text-2xl font-semibold text-primary">{v}</div>
              </div>
            ))}
          </div>
          <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-gradient-to-r from-primary/10 to-secondary/10 px-6 py-4">
              <div>
                <h2 className="flex items-center gap-2 font-display text-xl font-semibold">
                  <Sparkles className="h-5 w-5 text-secondary" /> AI marketing memo
                </h2>
                <p className="text-sm text-muted-foreground">Tests your choice against your own evidence and names the blind spots.</p>
              </div>
              <button onClick={runAI} disabled={busy || !s.findings.length} className="inline-flex items-center gap-2 rounded-lg bg-secondary px-4 py-2 text-sm font-semibold text-secondary-foreground disabled:opacity-50">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />} {aiSec?.ai ? "Regenerate" : "Write the memo"}
              </button>
            </div>
            <div className="px-6 py-5">
              {aiSec?.ai ? (
                <>
                  <Markdown>{aiSec.ai.text}</Markdown>
                  <p className="mt-3 text-[11px] text-muted-foreground">Source: {sourceLabel(aiSec.ai.source)}</p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Write the memo once you have findings, a choice and a simulation.</p>
              )}
            </div>
          </div>
          <SectionStrip id="five-c" />
          <div className="flex justify-between">
            <button onClick={() => setStage(3)} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-sm">
              <ArrowLeft className="h-4 w-4" /> Back to the decision
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
