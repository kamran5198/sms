"use client"

import { getCase } from "./cases"
import { clearResult, getSuiteState } from "./store"

/* Writes a case's exhibit data into the simulator's saved state, so the
   simulator opens with the case already entered. */

const K = (k: string) => `stratsim:state:${k}`
const put = (k: string, v: unknown) => localStorage.setItem(K(k), JSON.stringify(v))
const del = (k: string) => localStorage.removeItem(K(k))
const rows = (id: string, i = 0) => getCase(id)!.exhibits[i].rows

/** Forget a Matrix Lab tool's old summary and AI so the new case data is reported fresh. */
function resetTool(key: string) {
  try {
    const t = JSON.parse(localStorage.getItem("stratsim:state:matrix-lab:tools") || "{}")
    delete t[key]
    localStorage.setItem("stratsim:state:matrix-lab:tools", JSON.stringify(t))
  } catch {}
}

const IMPACT: Record<string, string> = { "+": "Positive (+ive)", "-": "Negative (-ive)", "~": "Neutral (~)" }

export function loadCase(id: string): string | null {
  const c = getCase(id)
  if (!c?.loadable) return null
  switch (id) {
    case "vision-mission": {
      const r = rows(id)
      put("vision-compass:vision", String(r[0][1]))
      put("vision-compass:mission", String(r[1][1]))
      put("vision-compass:results", null)
      put("vision-compass:tab", 1)
      clearResult("vision-compass")
      return c.href
    }
    case "five-c": {
      const opts = rows(id, 0)
      const ev = rows(id, 1)
      const cid: Record<string, string> = { Customers: "customers", Context: "context", Company: "company", Collaborators: "collaborators", Competitors: "competitors" }
      put("five-c:state", {
        company: "Zaiqa Foods",
        decision: "Which growth move should Zaiqa back with PKR 400 million next year?",
        currency: "PKR m",
        options: opts.map((o) => ({ id: String(o[0]), name: String(o[1]).split(" via ")[0], description: String(o[1]), potential: Number(o[2]), investment: Number(o[3]) })),
        findings: ev.map((r, i) => ({ id: `case-${i}`, c: cid[String(r[0])], text: String(r[1]), evidence: String(r[2]), importance: 3, confidence: 3, effect: {} })),
        favourability: {},
      })
      put("five-c:stage", 1)
      put("five-c:tab", "customers")
      clearResult("five-c")
      return c.href
    }
    case "pestle": {
      const e = (factor: string, riskLevel: string, impact: string, timeframe: string, oppTh: string) => ({
        id: Math.random(),
        factor,
        riskLevel,
        impactLevel: IMPACT[impact],
        timeframe,
        oppTh,
      })
      put("pestle:entries", {
        Political: [e("Transport authority drafting a licensing regime for app-based riders", "High", "-", "Short-term", "Threat")],
        Economic: [
          e("Petrol price swings of 20% within a quarter", "High", "-", "Short-term", "Threat"),
          e("High interest rates on vehicle loans for riders", "Medium", "-", "Medium-term", "Threat"),
        ],
        Social: [
          e("Young, mobile-first population", "Low", "+", "Long-term", "Opportunity"),
          e("Rising demand for women-only rides", "Low", "+", "Medium-term", "Opportunity"),
        ],
        Technological: [
          e("Fast growth of QR and instant digital payments", "Low", "+", "Short-term", "Opportunity"),
          e("Cheaper electric motorbikes arriving", "Medium", "+", "Medium-term", "Opportunity"),
        ],
        Legal: [e("Personal data protection bill with breach penalties", "Medium", "~", "Medium-term", "Threat")],
        Environmental: [e("Summer heat waves cut afternoon demand and rider safety", "Medium", "-", "Short-term", "Threat")],
      })
      clearResult("pestle")
      return c.href
    }
    case "swot": {
      const r = rows(id)
      const q = (t: string) => r.filter((x) => x[0] === t).map((x, i) => ({ id: `${t}-${i}`, text: String(x[1]) }))
      const swot = { strengths: q("Strength"), weaknesses: q("Weakness"), opportunities: q("Opportunity"), threats: q("Threat") }
      put("matrix-lab:swot", swot)
      localStorage.setItem("swotData", JSON.stringify(swot))
      del("matrix-lab:SWOT:ai")
      resetTool("SWOT")
      return c.href
    }
    case "ife":
    case "efe": {
      const r = rows(id)
      const f = (t: string) =>
        r.filter((x) => x[0] === t).map((x) => ({ factor: String(x[1]), weight: Number(x[2]), rating: Number(x[3]), weightedScore: Number(x[2]) * Number(x[3]) }))
      if (id === "ife") {
        put("matrix-lab:IFE:strengths", f("Strength"))
        put("matrix-lab:IFE:weaknesses", f("Weakness"))
        del("matrix-lab:IFE:ai")
      resetTool("IFE")
      } else {
        put("matrix-lab:EFE:opportunities", f("Opportunity"))
        put("matrix-lab:EFE:threats", f("Threat"))
        del("matrix-lab:EFE:ai")
      resetTool("EFE")
      }
      return c.href
    }
    case "cpm": {
      const r = rows(id)
      const sc = (v: unknown, w: number) => ({ rating: Number(v), weightedScore: Number(v) * w })
      put("matrix-lab:CPM:companyName", "Meher Textiles")
      put("matrix-lab:CPM:competitor1Name", "Chenab Home")
      put("matrix-lab:CPM:competitor2Name", "Ravi Linens")
      put(
        "matrix-lab:CPM:factors",
        r.map((x) => {
          const w = Number(x[1])
          return { factor: String(x[0]), weight: w, company: sc(x[2], w), competitor1: sc(x[3], w), competitor2: sc(x[4], w) }
        }),
      )
      del("matrix-lab:CPM:ai")
      resetTool("CPM")
      return c.href
    }
    case "bcg": {
      put(
        "matrix-lab:BCG:units",
        rows(id).map((x) => ({ name: String(x[0]), marketShare: Number(x[1]), marketGrowth: Number(x[2]), revenue: Number(x[3]) })),
      )
      del("matrix-lab:BCG:ai")
      resetTool("BCG")
      return c.href
    }
    case "space": {
      const r = rows(id)
      put("matrix-lab:SPACE:fs", Number(r[0][2]))
      put("matrix-lab:SPACE:ca", Number(r[1][2]))
      put("matrix-lab:SPACE:is", Number(r[2][2]))
      put("matrix-lab:SPACE:es", Number(r[3][2]))
      del("matrix-lab:SPACE:ai")
      resetTool("SPACE")
      return c.href
    }
    case "qspm": {
      const r = rows(id)
      const factors = r.map((x) => ({ factor: String(x[1]), weight: Number(x[2]), type: String(x[0]).toLowerCase() }))
      const strat = (col: number, sid: string, name: string) => {
        const scores: Record<number, number> = {}
        r.forEach((x, i) => (scores[i] = Number(x[col])))
        return { id: sid, name, scores, totalScore: r.reduce((s, x) => s + Number(x[2]) * Number(x[col]), 0) }
      }
      put("matrix-lab:QSPM:factors", factors)
      put("matrix-lab:QSPM:strategies", [strat(3, "1", "A: Gulf D2C brand"), strat(4, "2", "B: Looms and recycled cotton")])
      del("matrix-lab:QSPM:ai")
      resetTool("QSPM")
      return c.href
    }
  }
  return null
}

/** Loads the Meher Textiles IFE, EFE and CPM cases into the Position Analyzer wizard. */
export function loadAnalyzerCase(): string {
  const ife = rows("ife")
  const efe = rows("efe")
  const cpm = rows("cpm")
  const f = (r: (string | number)[][], t: string, p: string) =>
    r.filter((x) => x[0] === t).map((x, i) => ({ id: `${p}-${i}`, name: String(x[1]), weight: Number(x[2]), rating: Number(x[3]) }))
  const csfs = cpm.map((x, i) => ({ id: `csf-${i}`, name: String(x[0]), weight: Number(x[1]) }))
  const ratings = (col: number) => Object.fromEntries(cpm.map((x, i) => [`csf-${i}`, Number(x[col])]))
  put("strategic-analysis:case-seed", {
    efe: { opportunities: f(efe, "Opportunity", "opp"), threats: f(efe, "Threat", "threat") },
    ife: { strengths: f(ife, "Strength", "str"), weaknesses: f(ife, "Weakness", "weak") },
    cpm: {
      csfs,
      companies: [
        { id: "comp-0", name: "Meher Textiles", ratings: ratings(2) },
        { id: "comp-1", name: "Chenab Home", ratings: ratings(3) },
        { id: "comp-2", name: "Ravi Linens", ratings: ratings(4) },
      ],
    },
  })
  put("strategic-analysis:profile", {
    username: getSuiteState().participant?.name ?? "Participant",
    companyName: "Meher Textiles",
    industry: "Home-textile exports",
  })
  del("strategic-analysis:step")
  clearResult("strategic-analysis")
  del("strategic-analysis:data")
  return "/sim/strategic-analysis"
}
