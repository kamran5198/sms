"use client"

import { useEffect, useRef, useState } from "react"
import { ChevronDown, FileDown, FileText, Loader2 } from "lucide-react"
import { toast } from "sonner"
import { getModule, type ModuleId } from "@/lib/suite/modules"
import { useSuite } from "@/lib/suite/store"
import { downloadModuleReport, downloadSectionReport } from "@/lib/suite/report"
import { cn } from "@/lib/utils"

const empty = () =>
  toast.info("Nothing to report yet", { description: "Work through this part first. Results save automatically, then the PDF is ready." })

/** Top-bar menu: full simulator report plus one PDF per section. */
export function ReportMenu({ id }: { id: ModuleId }) {
  const r = useSuite().results[id]
  const mod = getModule(id)!
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener("mousedown", close)
    return () => document.removeEventListener("mousedown", close)
  }, [])

  const run = async (key: string, fn: () => Promise<boolean>) => {
    setBusy(key)
    try {
      const ok = await fn()
      if (!ok) empty()
      else setOpen(false)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm text-white/85 ring-1 ring-white/15 transition hover:bg-white/10 hover:text-white"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
        <span className="hidden sm:inline">Reports</span>
        <ChevronDown className="h-3.5 w-3.5 opacity-70" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-xl border border-border bg-card text-foreground shadow-elevated animate-scale-in">
          <div className="border-b border-border px-4 py-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">PDF reports</div>
            <div className="text-sm font-semibold">{mod.title}</div>
          </div>
          <button
            role="menuitem"
            onClick={() => run("full", () => downloadModuleReport(id))}
            className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-muted"
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              {busy === "full" ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />}
            </span>
            <span>
              <span className="block text-sm font-semibold">Complete simulator report</span>
              <span className="block text-xs text-muted-foreground">Summary plus every section{r?.sections?.length ? ` (${r.sections.length})` : ""}</span>
            </span>
          </button>
          <div className="max-h-72 overflow-auto border-t border-border py-1">
            <div className="px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Section reports</div>
            {r?.sections?.length ? (
              r.sections.map((s) => (
                <button
                  key={s.id}
                  role="menuitem"
                  onClick={() => run(s.id, () => downloadSectionReport(id, s.id))}
                  className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition hover:bg-muted"
                >
                  {busy === s.id ? <Loader2 className="h-4 w-4 animate-spin text-primary" /> : <FileText className="h-4 w-4 text-primary" />}
                  <span className="min-w-0 flex-1 truncate">{s.title}</span>
                </button>
              ))
            ) : (
              <p className="px-4 pb-3 text-xs text-muted-foreground">Section PDFs appear here as you complete each part.</p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

/** Inline button for one section's PDF. */
export function SectionPdfButton({ id, section, label = "Section PDF", className }: { id: ModuleId; section: string; label?: string; className?: string }) {
  const [busy, setBusy] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        setBusy(true)
        try {
          if (!(await downloadSectionReport(id, section))) empty()
        } finally {
          setBusy(false)
        }
      }}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground shadow-sm transition hover:border-primary/40 hover:bg-muted",
        className,
      )}
    >
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileText className="h-3.5 w-3.5 text-primary" />}
      {label}
    </button>
  )
}

/** A strip listing every section PDF of a module, plus the complete report. */
export function SectionStrip({ id, className }: { id: ModuleId; className?: string }) {
  const r = useSuite().results[id]
  const [busy, setBusy] = useState(false)
  if (!r?.sections?.length) return null
  return (
    <div className={cn("rounded-2xl border border-border bg-card p-5 shadow-card", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">PDF reports</div>
          <div className="font-display text-lg font-semibold">Download by section, or the complete report</div>
        </div>
        <button
          type="button"
          onClick={async () => {
            setBusy(true)
            try {
              await downloadModuleReport(id)
            } finally {
              setBusy(false)
            }
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:brightness-110"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileDown className="h-4 w-4" />} Complete report
        </button>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {r.sections.map((s) => (
          <SectionPdfButton key={s.id} id={id} section={s.id} label={s.title} />
        ))}
      </div>
    </div>
  )
}
