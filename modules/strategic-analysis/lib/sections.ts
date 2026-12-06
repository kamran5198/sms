import type { ReportSection } from "@/lib/suite/store"

export interface Factor { id: string; name: string; weight: number; rating: number }
export interface MatrixData {
  efe?: { opportunities: Factor[]; threats: Factor[] }
  ife?: { strengths: Factor[]; weaknesses: Factor[] }
  cpm?: { csfs: { id: string; name: string; weight: number }[]; companies: { id: string; name: string; ratings: Record<string, number> }[] }
}
export type MatrixKey = "efe" | "ife" | "cpm"

const named = (a: Factor[] = []) => a.filter((x) => x.name?.trim())
const sum = (a: Factor[] = []) => a.reduce((s, f) => s + (f.weight || 0) * (f.rating || 0), 0)
const wsum = (a: { weight: number }[] = []) => a.reduce((s, f) => s + (f.weight || 0), 0)
const weightNote = (w: number) => (Math.abs(w - 1) < 0.001 ? [] : [`Weights add up to ${w.toFixed(2)}, not 1.00, so this matrix is still a draft.`])

export const efeScore = (d: MatrixData) => (d.efe ? sum(d.efe.opportunities) + sum(d.efe.threats) : 0)
export const ifeScore = (d: MatrixData) => (d.ife ? sum(d.ife.strengths) + sum(d.ife.weaknesses) : 0)
export function cpmScores(d: MatrixData) {
  const out: Record<string, number> = {}
  d.cpm?.companies.forEach((c) => (out[c.id] = d.cpm!.csfs.reduce((s, f) => s + (f.weight || 0) * (c.ratings[f.id] || 1), 0)))
  return out
}

const row = (t: string, x: Factor) => [t, x.name, x.weight, x.rating, (x.weight * x.rating).toFixed(2)]
const cols = ["Type", "Factor", "Weight", "Rating (1-4)", "Weighted"]
const mid = (s: number) => (s >= 2.5 ? "above" : "below")

export function buildSection(key: MatrixKey, d: MatrixData, company = "The company"): ReportSection | null {
  if (key === "efe" && d.efe) {
    const s = efeScore(d)
    const top = [...named(d.efe.opportunities)].sort((a, b) => b.weight * b.rating - a.weight * a.rating)[0]
    const thr = [...named(d.efe.threats)].sort((a, b) => b.weight - a.weight)[0]
    return {
      id: "efe",
      title: "EFE matrix: external factors",
      headline: `${company} scores ${s.toFixed(2)} on the EFE matrix, ${mid(s)} the 2.50 midpoint: it responds ${s >= 2.5 ? "well" : "weakly"} to its environment.`,
      metrics: [
        { label: "EFE total weighted score", value: s.toFixed(2) },
        { label: "Opportunities score", value: sum(d.efe.opportunities).toFixed(2) },
        { label: "Threats score", value: sum(d.efe.threats).toFixed(2) },
        { label: "Total weight", value: (wsum(d.efe.opportunities) + wsum(d.efe.threats)).toFixed(2) },
      ],
      highlights: [
        ...weightNote(wsum(d.efe.opportunities) + wsum(d.efe.threats)),
        ...(top ? [`Best-captured opportunity: ${top.name}`] : []),
        ...(thr ? [`Heaviest threat: ${thr.name}`] : []),
      ],
      tables: [{ title: "EFE matrix", columns: cols, rows: [...named(d.efe.opportunities).map((x) => row("Opportunity", x)), ...named(d.efe.threats).map((x) => row("Threat", x)), ["", "Total", "", "", s.toFixed(2)]] }],
    }
  }
  if (key === "ife" && d.ife) {
    const s = ifeScore(d)
    const str = [...named(d.ife.strengths)].sort((a, b) => b.weight * b.rating - a.weight * a.rating)[0]
    const wk = [...named(d.ife.weaknesses)].sort((a, b) => b.weight - a.weight)[0]
    return {
      id: "ife",
      title: "IFE matrix: internal factors",
      headline: `${company} scores ${s.toFixed(2)} on the IFE matrix, ${mid(s)} the 2.50 midpoint: its internal position is ${s >= 2.5 ? "strong" : "weak"}.`,
      metrics: [
        { label: "IFE total weighted score", value: s.toFixed(2) },
        { label: "Strengths score", value: sum(d.ife.strengths).toFixed(2) },
        { label: "Weaknesses score", value: sum(d.ife.weaknesses).toFixed(2) },
        { label: "Total weight", value: (wsum(d.ife.strengths) + wsum(d.ife.weaknesses)).toFixed(2) },
      ],
      highlights: [
        ...weightNote(wsum(d.ife.strengths) + wsum(d.ife.weaknesses)),
        ...(str ? [`Biggest strength: ${str.name}`] : []),
        ...(wk ? [`Heaviest weakness: ${wk.name}`] : []),
      ],
      tables: [{ title: "IFE matrix", columns: cols, rows: [...named(d.ife.strengths).map((x) => row("Strength", x)), ...named(d.ife.weaknesses).map((x) => row("Weakness", x)), ["", "Total", "", "", s.toFixed(2)]] }],
    }
  }
  if (key === "cpm" && d.cpm) {
    const sc = cpmScores(d)
    const comps = d.cpm.companies
    const ranked = comps.map((c) => ({ name: c.name, score: sc[c.id] ?? 0 })).sort((a, b) => b.score - a.score)
    const csfs = d.cpm.csfs.filter((c) => c.name?.trim())
    return {
      id: "cpm",
      title: "Competitive Profile Matrix",
      headline: ranked[0] ? `${ranked[0].name} leads the CPM with ${ranked[0].score.toFixed(2)}${ranked[1] ? `, ahead of ${ranked[1].name} (${ranked[1].score.toFixed(2)})` : ""}.` : "CPM not completed.",
      metrics: [...ranked.map((r, i) => ({ label: `Rank ${i + 1}`, value: `${r.name} (${r.score.toFixed(2)})` })), { label: "Total weight", value: wsum(d.cpm.csfs).toFixed(2) }],
      highlights: weightNote(wsum(d.cpm.csfs)),
      tables: [{
        title: "CPM ratings (1 = major weakness, 4 = major strength)",
        columns: ["Critical success factor", "Weight", ...comps.map((c) => c.name)],
        rows: [...csfs.map((c) => [c.name, c.weight, ...comps.map((co) => co.ratings[c.id] || 1)]), ["Total weighted", "", ...comps.map((co) => (sc[co.id] ?? 0).toFixed(2))]],
      }],
    }
  }
  return null
}
