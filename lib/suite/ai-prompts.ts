/* Prompt builders and the offline analyst used by /api/ai.
   Every task has a prompt for the language model and a rule-based fallback,
   so the suite still gives a useful answer with no API key or no network. */

type Any = any

const SYSTEM =
  "You are a senior strategy consultant and business-school professor. Write for executives: specific, evidence-based, no filler. Use Markdown with short headings and bullet points. Refer to the participant's own numbers. Never invent facts about real companies."

const num = (v: Any, d = 2) => (typeof v === "number" && isFinite(v) ? v.toFixed(d) : String(v ?? "-"))

/* ------------------------------------------------------------------ prompts */

export function buildPrompt(task: string, payload: Any, prompt?: string): { system: string; prompt: string } {
  if (prompt && !payload) return { system: SYSTEM, prompt }

  if (task === "pestle") {
    const all = flattenPestle(payload?.entries)
    return {
      system: SYSTEM + " You specialise in PESTLE analysis.",
      prompt: `PESTLE analysis for ${payload?.organisation || "the organisation"}.
Factors (${all.length}):
${all.map((e) => `- [${e.category}] ${e.factor} | ${e.oppTh} | risk ${e.riskLevel} | impact ${e.impactLevel} | ${e.timeframe}`).join("\n")}

Write:
1. Executive summary (3 sentences)
2. Key opportunities and how to exploit each
3. Critical threats and how to mitigate each
4. 5 strategic recommendations
5. Top 3 priority actions with timeframes`,
    }
  }

  if (task.startsWith("matrix:")) {
    const tool = task.split(":")[1]
    return {
      system: SYSTEM + ` You are analysing a ${tool} matrix.`,
      prompt: `Analyse this ${tool} data and give strategic recommendations. Interpret the totals against the standard benchmarks (e.g. 2.5 for IFE/EFE), name the 2-3 factors that matter most, and end with 3 concrete actions.\n\n${JSON.stringify(payload, null, 2).slice(0, 9000)}`,
    }
  }

  if (task === "value-chain") {
    const gs = payload?.gameState ?? {}
    const first = gs.history?.[0]?.kpis ?? gs.kpis ?? {}
    const last = gs.kpis ?? {}
    return {
      system: SYSTEM + " You specialise in Porter's Value Chain.",
      prompt: `Value chain simulation results for ${gs.companyName || "the company"} over ${gs.totalQuarters || 12} quarters.
Start -> end: profit margin ${num(first.profitMargin, 1)}% -> ${num(last.profitMargin, 1)}%, efficiency ${num(first.efficiency, 0)} -> ${num(last.efficiency, 0)}, customer satisfaction ${num(first.customerSatisfaction, 0)} -> ${num(last.customerSatisfaction, 0)}, innovation ${num(first.innovationIndex, 0)} -> ${num(last.innovationIndex, 0)}, morale ${num(first.employeeMorale, 0)} -> ${num(last.employeeMorale, 0)}, cash $${num(first.cashReserves, 0)}K -> $${num(last.cashReserves, 0)}K.
Activity investment levels (1-5): ${Object.entries(gs.activities ?? {}).map(([k, v]: Any) => `${k} ${v.level}`).join(", ")}.
Recent decisions: ${(gs.history ?? []).slice(-3).map((h: Any) => (h.decisions ?? []).join(", ")).join(" | ")}

Give 4-6 recommendations formatted as **[Activity]: [Title]** followed by 2-3 sentences each. Cover declines, untapped linkages between activities, and the trade-off between margin and capability.`,
    }
  }

  if (task === "competitive-advantage") {
    const f = payload?.frameworks ?? []
    return {
      system: SYSTEM + " You specialise in RBV, Dynamic Capabilities and Complex Adaptive Systems.",
      prompt: `Competitive advantage assessment of Quantum Logistics. Overall ${num(payload?.overallScore, 1)}%.
${f.map((x: Any) => `${x.name} (${x.framework}): ${num(x.percentage, 1)}%\n${(x.indicators ?? []).map((i: Any) => `  - ${i.indicator}: ${num(i.percentage, 1)}%`).join("\n")}`).join("\n")}

Write: executive summary; strengths to leverage; critical gaps; one recommendation per framework; a prioritised top-3 action plan.`,
    }
  }

  if (task === "vision-compass") {
    return {
      system: SYSTEM + " You are an expert on vision and mission statements (David & David's nine mission components).",
      prompt: `Critique this statement of purpose.
Vision: "${payload?.vision || "(none)"}"
Mission: "${payload?.mission || "(none)"}"
Rule-based check: vision traits present ${payload?.visionScore}/5, mission components present ${payload?.missionScore}/9, overall ${payload?.totalScore}/100. Missing: ${(payload?.missing ?? []).join(", ") || "none"}.

Write: a 2-sentence verdict; what works; what is missing and why it matters; then a rewritten vision (one sentence) and a rewritten mission (under 60 words) that cover the missing components.`,
    }
  }

  if (task === "five-c") {
    const p = payload ?? {}
    const opt = (id: string) => (p.options ?? []).find((o: Any) => o.id === id)?.name ?? id
    const eff = (f: Any) => Object.entries(f.effect ?? {}).map(([k, v]) => `${k}${Number(v) > 0 ? "+" : Number(v) < 0 ? "-" : "0"}`).join(" ")
    return {
      system: SYSTEM + " You are a marketing strategy professor who teaches the 5C situation analysis (Customers, Context, Company, Collaborators, Competitors).",
      prompt: `Company: ${p.company || "the company"}. Decision: ${p.decision || "a marketing growth move"}.
Options (evidence index -100..100, potential and investment in ${p.currency}):
${(p.options ?? []).map((o: Any) => `- ${o.id}: ${o.name} | index ${o.index} | potential ${o.potential} | investment ${o.investment}`).join("\n")}
Findings (C | finding | importance 1-5 | confidence 1-5 | effect on options):
${(p.findings ?? []).map((f: Any) => `- ${f.c} | ${f.text} | ${f.importance} | ${f.confidence} | ${eff(f)}`).join("\n")}
Favourability by C (0-10): ${JSON.stringify(p.favourability ?? {})}
Chosen option: ${p.choice ? opt(p.choice) : "none yet"}. Rationale: ${p.rationale || "none given"}.
Simulation: ${p.sim ? `P10 ${p.sim.p10}, median ${p.sim.p50}, P90 ${p.sim.p90}, break-even chance ${p.sim.breakEvenProb}%, competitor hit ${p.sim.competitorHitProb}%` : "not run"}.
Analysis quality score: ${p.quality}/100.

Write a marketing memo with these sections:
### Verdict on the decision (does the evidence support the chosen option?)
### What each C is telling us (one line per C)
### Blind spots in this analysis (missing evidence, weak confidence, untagged findings)
### The marketing plan in brief (target customer, value proposition, channel and partners, competitive response)
### Three risks to manage, each with a leading indicator`,
    }
  }

  if (task === "synthesis") {
    return {
      system:
        SYSTEM +
        " You are writing a one-page board memo that connects the results of several strategy simulations into one coherent strategic picture.",
      prompt: `Participant: ${payload?.participant?.name} (${payload?.participant?.role || "participant"}, ${payload?.participant?.organisation}).
Simulation results:
${(payload?.results ?? [])
  .map((r: Any) => `## ${r.title} (${r.stage}) - ${r.scoreLabel}: ${r.score ?? "n/a"}/100\n${r.headline}\n${(r.highlights ?? []).map((h: string) => "- " + h).join("\n")}`)
  .join("\n\n")}

Write a board memo with these sections:
### The strategic picture (3-4 sentences linking purpose, environment, capability and choice)
### Where the evidence agrees
### Where it conflicts (tensions between modules)
### The strategy we recommend
### 90-day action plan (5 bullets, each with an owner role and a measure)
### What to watch (3 leading indicators)`,
    }
  }

  return { system: SYSTEM, prompt: prompt || JSON.stringify(payload ?? {}).slice(0, 9000) }
}

/* ------------------------------------------------------------- offline analyst */

function flattenPestle(entries: Any): Any[] {
  const out: Any[] = []
  Object.keys(entries ?? {}).forEach((c) => (entries[c] ?? []).forEach((e: Any) => out.push({ ...e, category: c })))
  return out
}

const RISK_W: Record<string, number> = { High: 3, Medium: 2, Low: 1 }

function matrixOffline(tool: string, d: Any): string {
  const lines: string[] = [`### ${tool} reading (offline analyst)`]
  const total = d?.totalWeightedScore ?? d?.total
  if (tool === "IFE" || tool === "EFE") {
    const t = Number(total)
    const ok = t >= 2.5
    lines.push(
      `Your total weighted score is **${num(t)}** against the 2.50 midpoint. ${
        tool === "IFE"
          ? ok ? "The internal position is above average: strengths outweigh weaknesses." : "The internal position is below average: weaknesses are dragging the organisation down."
          : ok ? "The organisation responds better than average to its external environment." : "The organisation is not capitalising on opportunities or avoiding threats well enough."
      }`,
    )
    const listA = tool === "IFE" ? d?.strengths : d?.opportunities
    const listB = tool === "IFE" ? d?.weaknesses : d?.threats
    const top = (arr: Any[]) =>
      [...(arr ?? [])].sort((a, b) => b.weight * b.rating - a.weight * a.rating).slice(0, 3)
    const a = top(listA)
    const b = top(listB)
    if (a.length) lines.push(`\n**Biggest ${tool === "IFE" ? "strengths" : "opportunities"}:**\n${a.map((x: Any) => `- ${x.factor || x.name} (weighted ${num(x.weight * x.rating)})`).join("\n")}`)
    if (b.length) lines.push(`\n**Biggest ${tool === "IFE" ? "weaknesses" : "threats"}:**\n${b.map((x: Any) => `- ${x.factor || x.name} (weighted ${num(x.weight * x.rating)})`).join("\n")}`)
    lines.push(
      `\n**Actions**\n- Put the largest-weighted ${tool === "IFE" ? "strength" : "opportunity"} at the centre of next year's plan.\n- Assign an owner and a 90-day fix to the heaviest ${tool === "IFE" ? "weakness" : "threat"}.\n- Re-rate every factor next quarter: a matrix is a snapshot, not a verdict.`,
    )
    return lines.join("\n")
  }
  lines.push(
    "The figures you entered are summarised in the tables above. Read the highest weighted scores first: they are the factors the strategy has to answer.",
    "\n**Actions**\n- Confirm the weights with two colleagues before acting on the totals.\n- Turn the top two findings into strategic objectives with measures.\n- Re-run this matrix after your next planning cycle and compare.",
  )
  return lines.join("\n")
}

export function offlineAnalyst(task: string, payload: Any): string {
  const note = "\n\n_Generated by the built-in analyst. Add a free GEMINI_API_KEY in Vercel for a full AI analysis._"

  if (task === "pestle") {
    const all = flattenPestle(payload?.entries)
    const opp = all.filter((e) => e.oppTh === "Opportunity")
    const thr = all.filter((e) => e.oppTh === "Threat")
    const byCat = Object.entries(
      all.reduce((m: Record<string, number>, e) => ((m[e.category] = (m[e.category] ?? 0) + 1), m), {}),
    ).sort((a: any, b: any) => b[1] - a[1])
    const urgent = [...thr].sort((a, b) => (RISK_W[b.riskLevel] ?? 0) - (RISK_W[a.riskLevel] ?? 0)).slice(0, 3)
    const best = [...opp].sort((a, b) => (RISK_W[a.riskLevel] ?? 0) - (RISK_W[b.riskLevel] ?? 0)).slice(0, 3)
    return (
      `### Executive summary\nYou logged **${all.length} factors**: ${opp.length} opportunities and ${thr.length} threats. ${
        byCat[0] ? `The environment is dominated by **${byCat[0][0]}** forces.` : ""
      } ${opp.length >= thr.length ? "On balance the environment is favourable, so the strategy should lean towards growth." : "On balance the environment is hostile, so the strategy should protect the core first."}\n\n` +
      `### Opportunities to move on first\n${best.map((e) => `- **${e.factor}** (${e.category}, ${e.timeframe}): low-risk entry point; assign an owner and a pilot.`).join("\n") || "- None logged yet."}\n\n` +
      `### Threats to neutralise\n${urgent.map((e) => `- **${e.factor}** (${e.category}, risk ${e.riskLevel}): build a contingency plan and a trigger to watch.`).join("\n") || "- None logged yet."}\n\n` +
      `### Gaps in the scan\n${["Political", "Economic", "Social", "Technological", "Legal", "Environmental"].filter((c) => !all.some((e) => e.category === c)).map((c) => `- No **${c}** factors yet: a blind spot worth five minutes.`).join("\n") || "- All six dimensions are covered."}` +
      note
    )
  }

  if (task.startsWith("matrix:")) return matrixOffline(task.split(":")[1], payload) + note

  if (task === "value-chain") {
    const gs = payload?.gameState ?? {}
    const first = gs.history?.[0]?.kpis ?? gs.kpis ?? {}
    const last = gs.kpis ?? {}
    const keys: [string, string][] = [
      ["profitMargin", "Profit margin"],
      ["efficiency", "Efficiency"],
      ["customerSatisfaction", "Customer satisfaction"],
      ["innovationIndex", "Innovation"],
      ["employeeMorale", "Employee morale"],
    ]
    const deltas = keys.map(([k, l]) => ({ l, d: (last[k] ?? 0) - (first[k] ?? 0) })).sort((a, b) => a.d - b.d)
    const acts = Object.entries(gs.activities ?? {}).sort((a: Any, b: Any) => a[1].level - b[1].level)
    return (
      `**Weakest movement: ${deltas[0]?.l}** (${deltas[0]?.d >= 0 ? "+" : ""}${num(deltas[0]?.d, 1)})\nThis is where the chain is leaking value. Trace it back to the activity that feeds it and raise investment there for two quarters.\n\n` +
      `**Strongest movement: ${deltas.at(-1)?.l}** (+${num(deltas.at(-1)?.d, 1)})\nProtect it: the activities behind it are your current source of advantage.\n\n` +
      `**Under-invested activities: ${acts.slice(0, 2).map(([k]) => k).join(" and ")}**\nSupport activities lift every primary activity, so low levels here cap the whole chain.\n\n` +
      `**Margin versus capability**\nCutting cost lifts margin now and erodes morale and innovation later. Check whether your margin gain came at that price.` +
      note
    )
  }

  if (task === "competitive-advantage") {
    const f = [...(payload?.frameworks ?? [])].sort((a: Any, b: Any) => b.percentage - a.percentage)
    const inds = f.flatMap((x: Any) => x.indicators ?? []).sort((a: Any, b: Any) => b.percentage - a.percentage)
    return (
      `### Executive summary\nOverall competitive position: **${num(payload?.overallScore, 1)}%**. The strongest lens is **${f[0]?.name}** and the weakest is **${f.at(-1)?.name}**.\n\n` +
      `### Strengths to leverage\n${inds.slice(0, 3).map((i: Any) => `- ${i.indicator} (${num(i.percentage, 0)}%)`).join("\n")}\n\n` +
      `### Critical gaps\n${inds.slice(-3).reverse().map((i: Any) => `- ${i.indicator} (${num(i.percentage, 0)}%)`).join("\n")}\n\n` +
      `### Action plan\n1. Build a 90-day initiative around the weakest indicator.\n2. Turn the strongest resource into a customer-visible promise.\n3. Re-assess in six months to see whether capabilities are renewing or decaying.` +
      note
    )
  }

  if (task === "vision-compass") {
    const missing: string[] = payload?.missing ?? []
    return (
      `### Verdict\nScore **${payload?.totalScore}/100**: ${payload?.visionScore}/5 vision traits and ${payload?.missionScore}/9 mission components are present.\n\n` +
      `### What is missing\n${missing.map((m) => `- **${m}**: add a phrase that answers it directly.`).join("\n") || "- Nothing major. Tighten the wording."}\n\n` +
      `### How to rewrite\n- Vision: one sentence, future tense, ambitious and unique to you.\n- Mission: name customers, offer, markets and the value you hold, in under 60 words.` +
      note
    )
  }

  if (task === "five-c") {
    const p = payload ?? {}
    const fs: Any[] = p.findings ?? []
    const opts: Any[] = [...(p.options ?? [])].sort((a, b) => b.index - a.index)
    const chosen = opts.find((o) => o.id === p.choice)
    const names: Record<string, string> = { customers: "Customers", context: "Context", company: "Company", collaborators: "Collaborators", competitors: "Competitors" }
    const thin = Object.keys(names).filter((c) => fs.filter((f) => f.c === c).length < 2)
    const untagged = fs.filter((f) => !Object.values(f.effect ?? {}).some((v) => Number(v) !== 0)).length
    return (
      `### Verdict on the decision\n${chosen ? `You chose **${chosen.name}** (evidence index ${chosen.index}). ${opts[0]?.id === chosen.id ? "It is the option your own evidence supports most." : `Your evidence supports **${opts[0]?.name}** more (index ${opts[0]?.index}); explain what the numbers miss or revisit the choice.`}` : "No option chosen yet."}\n\n` +
      `### What each C is telling us\n${Object.entries(names).map(([k, n]) => `- **${n}**: ${fs.filter((f) => f.c === k).length} finding(s), favourability ${p.favourability?.[k] ?? "not rated"}/10.`).join("\n")}\n\n` +
      `### Blind spots\n${thin.length ? `- Thin evidence on ${thin.map((c) => names[c]).join(", ")}.\n` : ""}${untagged ? `- ${untagged} finding(s) are not tagged as helping or hurting any option.\n` : ""}- Check that every high-importance finding has a source you would defend in front of the board.\n\n` +
      `### Three risks to manage\n1. Partner terms that erode margin. Watch commission and payment days.\n2. Competitor response in the first two quarters. Watch rival pricing and promotions.\n3. Capability gaps (certification, cold chain, digital). Watch milestone dates.` +
      note
    )
  }

  if (task === "synthesis") {
    const rs: Any[] = payload?.results ?? []
    const scored = rs.filter((r) => typeof r.score === "number").sort((a, b) => b.score - a.score)
    return (
      `### The strategic picture\n${payload?.participant?.organisation || "The organisation"} has results from ${rs.length} of 8 simulations. ${
        scored.length ? `The strongest result is **${scored[0].title}** (${scored[0].score}/100) and the weakest is **${scored.at(-1).title}** (${scored.at(-1).score}/100).` : ""
      }\n\n### Where the evidence agrees\n${scored.filter((r) => r.score >= 60).map((r) => `- ${r.title}: ${r.headline}`).join("\n") || "- Not enough strong results yet."}\n\n### Where it conflicts\n${scored.filter((r) => r.score < 60).map((r) => `- ${r.title}: ${r.headline}`).join("\n") || "- No weak areas recorded."}\n\n### 90-day action plan\n- Fix the weakest module's top gap first.\n- Turn the strongest result into the headline of the strategy.\n- Re-run the simulations at day 90 and compare this report.` +
      note
    )
  }

  if (task === "strategic-analysis") {
    const ife = Number(payload?.ife ?? 0)
    const efe = Number(payload?.efe ?? 0)
    const quad =
      ife >= 2.5 && efe >= 2.5 ? "Grow and build (intensive and integrative strategies)" : ife < 2.5 && efe < 2.5 ? "Harvest or divest" : "Hold and maintain (market penetration and product development)"
    return (
      `### Overall strategic position\nIFE **${num(ife)}** and EFE **${num(efe)}** place the organisation in the **${quad}** zone of the Internal-External matrix.\n\n` +
      `### Recommendations\n1. ${ife >= 2.5 ? "Use your internal strengths to go after the highest-weighted opportunity." : "Fix the heaviest internal weakness before expanding."}\n2. ${efe >= 2.5 ? "Keep monitoring threats: your response is good but not guaranteed." : "Build a response plan for the top two threats."}\n3. Benchmark against your strongest rival on the CPM factor with the biggest gap.\n\n### Success metrics\n- Re-score IFE and EFE every quarter\n- Track the CPM gap on your weakest factor` +
      note
    )
  }

  return "No AI provider is configured, and this analysis has no built-in fallback. Add a free GEMINI_API_KEY in Vercel to enable it." + note
}
