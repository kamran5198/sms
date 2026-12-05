export type CId = "customers" | "context" | "company" | "collaborators" | "competitors"

export interface CDef {
  id: CId
  name: string
  short: string
  hue: number
  icon: string
  lens: string
  questions: string[]
}

/* Guiding questions are written for this suite, organised around the five Cs of a
   marketing situation analysis. */
export const CS: CDef[] = [
  {
    id: "customers",
    name: "Customers",
    short: "Who buys, and why?",
    hue: 226,
    icon: "Users",
    lens: "Needs, segments, buying process and what the product means to people",
    questions: [
      "Which segments exist, how big are they and how fast are they growing?",
      "What functional job does the product do for each segment?",
      "What social role or emotion does buying it serve (status, care, identity)?",
      "Who influences, decides and pays? Where and how often do they buy?",
      "What would make them switch, and what are they willing to pay?",
    ],
  },
  {
    id: "context",
    name: "Context",
    short: "What is changing around the market?",
    hue: 36,
    icon: "Globe2",
    lens: "Economic, demographic, socio-cultural, technological, political-legal and natural environment",
    questions: [
      "Which economic forces (inflation, income, exchange rate) shape demand and cost?",
      "Which demographic and cultural shifts are changing how people buy?",
      "Which technologies are changing channels, products or costs?",
      "Which laws, standards or policies open or close options?",
      "How do environmental concerns affect customers, suppliers and reputation?",
    ],
  },
  {
    id: "company",
    name: "Company",
    short: "What can we really do?",
    hue: 262,
    icon: "Building2",
    lens: "Brand, capabilities, resources, product line, goals and culture",
    questions: [
      "What do customers already believe about our brand?",
      "Which capabilities and assets give us an edge, and which are missing?",
      "How much capacity, cash and talent can we commit?",
      "Does the opportunity fit our goals, culture and current product line?",
      "What have we tried before, and what did we learn?",
    ],
  },
  {
    id: "collaborators",
    name: "Collaborators",
    short: "Who must help us win?",
    hue: 158,
    icon: "Handshake",
    lens: "Distributors, retailers, suppliers, platforms, agencies and complementors",
    questions: [
      "Which partners do we need to reach the customer?",
      "What do they want from us, and what power do they hold?",
      "Which suppliers or certifications are prerequisites?",
      "Which complementary products or platforms make our offer more valuable?",
      "Where could a partner become a bottleneck or a rival?",
    ],
  },
  {
    id: "competitors",
    name: "Competitors",
    short: "Who else wants these customers?",
    hue: 0,
    icon: "Swords",
    lens: "Direct rivals, substitutes, new entrants and likely responses",
    questions: [
      "Who are the direct competitors and what share do they hold?",
      "What substitutes solve the same customer problem differently?",
      "Where is each rival strong or weak compared with us?",
      "Who might enter, and how fast?",
      "How will rivals respond if we move?",
    ],
  },
]

export interface Finding {
  id: string
  c: CId
  text: string
  evidence: string
  /** 1-5: how much it matters for the decision */
  importance: number
  /** 1-5: how solid the evidence is */
  confidence: number
  /** effect on each option: -1 hurts, 0 neutral, 1 helps */
  effect: Record<string, number>
}

export interface DecisionOption {
  id: string
  name: string
  description: string
  /** Year-1 revenue if everything goes right, in millions */
  potential: number
  /** Up-front investment, in millions */
  investment: number
}

export interface FiveCState {
  company: string
  decision: string
  currency: string
  findings: Finding[]
  options: DecisionOption[]
  favourability: Partial<Record<CId, number>>
  choice?: string
  rationale?: string
  sim?: SimResult
}

export interface SimResult {
  optionId: string
  runs: number
  p10: number
  p50: number
  p90: number
  breakEvenProb: number
  roiMedian: number
  competitorHitProb: number
  hist: { bucket: string; count: number }[]
  spreadNote: string
}

export const EMPTY_STATE: FiveCState = {
  company: "",
  decision: "",
  currency: "PKR m",
  findings: [],
  options: [
    { id: "A", name: "Option A", description: "", potential: 500, investment: 150 },
    { id: "B", name: "Option B", description: "", potential: 500, investment: 150 },
    { id: "C", name: "Option C", description: "", potential: 500, investment: 150 },
  ],
  favourability: {},
}

export const uid = () => Math.random().toString(36).slice(2, 9)

/* ---------------------------------------------------------------- analytics */

export function optionEvidence(findings: Finding[], optionId: string) {
  let score = 0
  let max = 0
  let support = 0
  let against = 0
  for (const f of findings) {
    const w = f.importance * (f.confidence / 5)
    const e = f.effect[optionId] ?? 0
    score += e * w
    if (e !== 0) max += w
    if (e > 0) support++
    if (e < 0) against++
  }
  const total = findings.reduce((s, f) => s + f.importance * (f.confidence / 5), 0)
  return {
    raw: score,
    /** -100..100: balance of weighted evidence for vs against */
    index: total ? Math.round((score / total) * 100) : 0,
    tagged: max,
    support,
    against,
  }
}

export function coverage(findings: Finding[]) {
  return CS.map((c) => ({ c, n: findings.filter((f) => f.c === c.id).length }))
}

/** 0-100 quality of the situation analysis itself */
export function analysisQuality(s: FiveCState) {
  const cov = coverage(s.findings)
  const coverageScore = cov.reduce((a, x) => a + Math.min(x.n, 3) / 3, 0) / CS.length
  const conf = s.findings.length ? s.findings.reduce((a, f) => a + f.confidence, 0) / (5 * s.findings.length) : 0
  const tagged = s.findings.length ? s.findings.filter((f) => Object.values(f.effect).some((v) => v !== 0)).length / s.findings.length : 0
  let decision = 0
  if (s.choice) {
    const ev = s.options.map((o) => ({ id: o.id, ...optionEvidence(s.findings, o.id) }))
    const best = [...ev].sort((a, b) => b.index - a.index)[0]
    const mine = ev.find((e) => e.id === s.choice)!
    decision = best.index <= 0 ? (mine.id === best.id ? 1 : 0.4) : Math.max(0, Math.min(1, (mine.index + 100) / (best.index + 100)))
  }
  const score = Math.round(100 * (0.35 * coverageScore + 0.2 * conf + 0.15 * tagged + 0.3 * decision))
  return { score, coverageScore, conf, tagged, decision }
}

/* Seeded random so the same analysis gives the same simulation. */
function rng(seed: number) {
  let t = seed >>> 0
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}
const normal = (r: () => number) => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r())

/**
 * Monte Carlo launch simulation. Evidence balance sets the expected share of
 * potential captured; thin or low-confidence analysis widens the spread;
 * competitor evidence against the option raises the chance of a damaging response.
 */
export function simulate(s: FiveCState, optionId: string, runs = 2000): SimResult {
  const o = s.options.find((x) => x.id === optionId)!
  const ev = optionEvidence(s.findings, optionId)
  const cov = coverage(s.findings)
  const thin = cov.filter((x) => x.n < 2).length
  const conf = s.findings.length ? s.findings.reduce((a, f) => a + f.confidence, 0) / s.findings.length : 2.5
  const fav = CS.map((c) => s.favourability[c.id] ?? 5)
  const favAvg = fav.reduce((a, b) => a + b, 0) / fav.length

  const mean = Math.max(0.05, Math.min(0.95, 0.45 + ev.index / 220 + (favAvg - 5) / 40))
  const sigma = 0.12 + 0.05 * thin + (5 - conf) * 0.03
  const compAgainst = s.findings.filter((f) => f.c === "competitors" && (f.effect[optionId] ?? 0) < 0).reduce((a, f) => a + f.importance, 0)
  const pComp = Math.min(0.6, 0.12 + compAgainst * 0.04)

  const seed = [...(optionId + s.findings.length + s.findings.map((f) => f.importance + f.confidence).join(""))].reduce((a, ch) => a * 31 + ch.charCodeAt(0), 7)
  const r = rng(seed)
  const out: number[] = []
  let hits = 0
  for (let i = 0; i < runs; i++) {
    let capture = mean + sigma * normal(r)
    if (r() < pComp) {
      capture -= 0.15 + 0.1 * r()
      hits++
    }
    capture = Math.max(0, Math.min(1.15, capture))
    out.push(o.potential * capture)
  }
  out.sort((a, b) => a - b)
  const q = (p: number) => out[Math.floor(p * (out.length - 1))]
  const max = out[out.length - 1] || 1
  const bins = 12
  const hist = Array.from({ length: bins }, (_, i) => {
    const lo = (max / bins) * i
    const hi = (max / bins) * (i + 1)
    return { bucket: `${Math.round(lo)}-${Math.round(hi)}`, count: out.filter((v) => v >= lo && (i === bins - 1 ? v <= hi : v < hi)).length }
  })
  const median = q(0.5)
  return {
    optionId,
    runs,
    p10: Math.round(q(0.1)),
    p50: Math.round(median),
    p90: Math.round(q(0.9)),
    breakEvenProb: Math.round((out.filter((v) => v >= o.investment).length / runs) * 100),
    roiMedian: Math.round(((median - o.investment) / Math.max(1, o.investment)) * 100),
    competitorHitProb: Math.round((hits / runs) * 100),
    hist,
    spreadNote:
      thin > 0
        ? `${thin} of the five Cs have fewer than two findings, which widens the range of outcomes.`
        : conf < 3
          ? "Evidence confidence is low, which widens the range of outcomes."
          : "Your analysis is broad and well evidenced, which narrows the range of outcomes.",
  }
}
