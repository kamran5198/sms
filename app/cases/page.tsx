import Link from "next/link"
import { ArrowRight, BookOpen, Upload } from "lucide-react"
import { CASES } from "@/lib/suite/cases"
import { MODULES, SUITE } from "@/lib/suite/modules"
import { Brand } from "@/components/suite/brand"
import { ModuleIcon } from "@/components/suite/module-icon"

export const metadata = { title: "Case library" }

export default function CaseLibrary() {
  return (
    <main className="min-h-screen bg-background">
      <header className="relative overflow-hidden bg-ink text-white">
        <div className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(50%_80%_at_85%_0%,hsl(262_55%_45%/.45),transparent),radial-gradient(30%_60%_at_0%_100%,hsl(41_78%_52%/.15),transparent)]" />
        <div className="relative mx-auto max-w-[1300px] px-5 pb-10 pt-4 sm:px-8">
          <div className="flex items-center justify-between">
            <Brand light />
            <Link href="/dashboard" className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-ink hover:brightness-110">Dashboard</Link>
          </div>
          <div className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-gold">Case library</div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-5xl">One page. One company. One decision.</h1>
          <p className="mt-3 max-w-2xl text-white/70">
            Short cases for every tool in the suite. Read the case, load its data into the simulator with one click, then do the analysis yourself. Each case prints on a single page.
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-[1300px] px-5 py-10 sm:px-8">
        {MODULES.filter((m) => CASES.some((c) => c.module === m.id)).map((m) => (
          <section key={m.id} className="mb-10">
            <div className="mb-3 flex items-center gap-2">
              <ModuleIcon name={m.icon} className="h-4 w-4 text-primary" />
              <h2 className="font-display text-xl font-semibold">{m.title}</h2>
              <span className="text-xs text-muted-foreground">· Module {m.order}</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {CASES.filter((c) => c.module === m.id).map((c) => (
                <Link key={c.id} href={`/cases/${c.id}`} className="group flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-elevated">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-secondary/10 px-2.5 py-1 text-[11px] font-semibold text-secondary">{c.tool}</span>
                    {c.loadable && (
                      <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                        <Upload className="h-3 w-3" /> Loads data
                      </span>
                    )}
                  </div>
                  <div className="mt-3 font-display text-lg font-semibold leading-snug">{c.title}</div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    {c.company} · {c.sector}
                  </div>
                  <p className="mt-3 flex-1 text-sm text-foreground/80">{c.hook}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    <BookOpen className="h-4 w-4" /> Read the case <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
        <p className="text-center text-xs text-muted-foreground">
          All companies and figures are fictional, written for classroom use. {SUITE.creditLong}.
        </p>
      </div>
    </main>
  )
}
