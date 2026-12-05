"use client"

import Link from "next/link"
import { BookOpen, Library, Upload } from "lucide-react"
import { toast } from "sonner"
import { casesForModule } from "@/lib/suite/cases"
import { loadAnalyzerCase, loadCase } from "@/lib/suite/case-loaders"
import type { ModuleId } from "@/lib/suite/modules"

/** Thin bar under the module header linking the module's teaching case(s). */
export function CaseBar({ id }: { id: ModuleId }) {
  const cases = casesForModule(id)
  if (!cases.length || id === "matrix-lab") return null

  const apply = (href: string | null) => {
    if (!href) return
    toast.success("Case data loaded")
    // a full reload makes every component re-read the newly loaded data
    window.location.assign(href)
  }
  const confirmLoad = () => window.confirm("Load the case data? It replaces what you have entered in this simulator.")

  return (
    <div className="no-print border-b border-border bg-secondary/5">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2 text-sm sm:px-6">
        <span className="flex items-center gap-1.5 font-semibold text-secondary">
          <BookOpen className="h-4 w-4" /> {cases.length > 1 ? "Cases" : "Case"}:
        </span>
        {cases.map((c) => (
          <Link key={c.id} href={`/cases/${c.id}`} className="font-medium underline-offset-4 hover:underline">
            {id === "strategic-analysis" ? `${c.tool} (${c.company})` : c.title.includes(c.company) ? c.title : `${c.company}: ${c.title}`}
          </Link>
        ))}
        {id === "strategic-analysis" ? (
          <button onClick={() => confirmLoad() && apply(loadAnalyzerCase())} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
            <Upload className="h-3.5 w-3.5" /> Load all three into the analyzer
          </button>
        ) : (
          cases[0].loadable && (
            <button onClick={() => confirmLoad() && apply(loadCase(cases[0].id))} className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              <Upload className="h-3.5 w-3.5" /> Load case data
            </button>
          )
        )}
        <Link href="/cases" className="ml-auto inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
          <Library className="h-3.5 w-3.5" /> Case library
        </Link>
      </div>
    </div>
  )
}
