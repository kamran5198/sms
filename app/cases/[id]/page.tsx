import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Building2, MapPin } from "lucide-react"
import { CASES, getCase } from "@/lib/suite/cases"
import { SUITE, getModule } from "@/lib/suite/modules"
import { Brand } from "@/components/suite/brand"
import { CaseActions } from "@/components/suite/case-actions"

export function generateStaticParams() {
  return CASES.map((c) => ({ id: c.id }))
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const c = getCase((await params).id)
  return { title: c ? `${c.tool} case: ${c.company}` : "Case" }
}

const fmt = (v: string | number) => (typeof v === "number" && v > 0 && v < 1 ? v.toFixed(2) : typeof v === "number" ? v.toLocaleString() : v)

export default async function CasePage({ params }: { params: Promise<{ id: string }> }) {
  const c = getCase((await params).id)
  if (!c) notFound()
  const mod = getModule(c.module)!
  const related = (c.related ?? []).map(getCase).filter(Boolean)

  return (
    <main className="min-h-screen bg-muted/40 pb-16">
      <header className="no-print bg-ink text-white">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-3">
          <Brand light />
          <Link href="/cases" className="inline-flex items-center gap-1.5 text-sm text-white/80 hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Case library
          </Link>
        </div>
      </header>

      <article className="mx-auto mt-6 max-w-4xl overflow-hidden rounded-2xl border border-border bg-card shadow-elevated">
        <div className="bg-ink px-8 py-7 text-white">
          <div className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
            Case · {c.tool} · {mod.title}
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold leading-tight sm:text-4xl">{c.title}</h1>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-white/70">
            <span className="flex items-center gap-1.5"><Building2 className="h-4 w-4 text-gold" /> {c.company}, {c.sector}</span>
            <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4 text-gold" /> {c.setting}</span>
          </div>
        </div>

        <div className="space-y-6 px-8 py-7">
          <CaseActions c={c} />
          <p className="border-l-4 border-gold pl-4 font-display text-xl italic leading-snug">{c.hook}</p>
          <div className="space-y-3 text-[15px] leading-relaxed text-foreground/85">
            {c.body.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {c.exhibits.map((ex) => (
            <figure key={ex.title}>
              <figcaption className="mb-2 text-sm font-semibold">{ex.title}</figcaption>
              <div className="overflow-x-auto rounded-xl border border-border">
                <table className="w-full text-sm">
                  <thead className="bg-ink text-left text-white">
                    <tr>
                      {ex.columns.map((col) => (
                        <th key={col} className="px-3 py-2 font-semibold">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ex.rows.map((r, i) => (
                      <tr key={i} className="border-t border-border odd:bg-muted/30">
                        {r.map((v, j) => (
                          <td key={j} className={`px-3 py-2 ${typeof v === "number" ? "tabular-nums" : ""}`}>{fmt(v)}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {ex.note && <p className="mt-1.5 text-xs text-muted-foreground">{ex.note}</p>}
            </figure>
          ))}

          <div className="rounded-xl bg-primary/5 p-5 ring-1 ring-primary/15">
            <h2 className="font-display text-lg font-semibold">Your tasks</h2>
            <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-[15px]">
              {c.tasks.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          </div>

          {related.length > 0 && (
            <div className="no-print">
              <div className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">Continue the {c.company} story</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {related.map((r) => (
                  <Link key={r!.id} href={`/cases/${r!.id}`} className="rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:bg-muted">
                    {r!.tool} case
                  </Link>
                ))}
              </div>
            </div>
          )}

          <p className="border-t border-border pt-4 text-xs text-muted-foreground">
            This case is fictional and written for classroom use. {SUITE.creditLong}.
          </p>
        </div>
      </article>
    </main>
  )
}
