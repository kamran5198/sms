"use client"

import { MODULES, SUITE, getModule, type ModuleId } from "./modules"
import { getSuiteState, type ModuleResult } from "./store"

/* Professional PDF reports built with jsPDF + autoTable (text-based, crisp, searchable). */

const INK: [number, number, number] = [18, 24, 48]
const BLUE: [number, number, number] = [30, 64, 175]
const GOLD: [number, number, number] = [214, 158, 46]
const MUTED: [number, number, number] = [100, 110, 135]
const LINE: [number, number, number] = [222, 226, 236]

const clean = (s: unknown) =>
  String(s ?? "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .replace(/…/g, "...")
    .replace(/[→➜]/g, "->")
    .replace(/[•●]/g, "-")
    .replace(/[✓✔✅]/g, "(yes)")
    .replace(/[❌✗]/g, "(no)")
    .replace(/ /g, " ")
    .replace(/[^\x09\x0A\x0D\x20-\x7E -ÿ]/g, "")

const fmtDate = (iso?: string) =>
  new Date(iso ?? Date.now()).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })

type Doc = any

async function newDoc() {
  const { jsPDF } = await import("jspdf")
  const autoTable = (await import("jspdf-autotable")).default
  const doc: Doc = new jsPDF({ unit: "mm", format: "a4" })
  return { doc, autoTable }
}

const W = 210
const H = 297
const M = 16

function ensure(doc: Doc, y: number, need: number) {
  if (y + need > H - 20) {
    doc.addPage()
    return 22
  }
  return y
}

function heading(doc: Doc, text: string, y: number, size = 13) {
  y = ensure(doc, y, 12)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(size)
  doc.setTextColor(...INK)
  doc.text(clean(text), M, y)
  return y + size * 0.5
}

function paragraph(doc: Doc, text: string, y: number, opts: { size?: number; color?: [number, number, number]; indent?: number; bold?: boolean } = {}) {
  const size = opts.size ?? 10
  doc.setFont("helvetica", opts.bold ? "bold" : "normal")
  doc.setFontSize(size)
  doc.setTextColor(...(opts.color ?? ([45, 52, 75] as [number, number, number])))
  const lines = doc.splitTextToSize(clean(text), W - 2 * M - (opts.indent ?? 0))
  for (const line of lines) {
    y = ensure(doc, y, size * 0.5)
    doc.text(line, M + (opts.indent ?? 0), y)
    y += size * 0.45
  }
  return y + 1.2
}

/** Render a small Markdown subset: headings, bullets, numbered lists, bold markers stripped. */
function markdown(doc: Doc, md: string, y: number) {
  const lines = clean(md).split(/\r?\n/)
  for (let raw of lines) {
    raw = raw.trimEnd()
    if (!raw.trim()) {
      y += 1.5
      continue
    }
    const strip = (s: string) => s.replace(/\*\*(.+?)\*\*/g, "$1").replace(/__(.+?)__/g, "$1").replace(/(^|\s)[_*](\S.*?\S|\S)[_*](?=\s|$|[.,;:])/g, "$1$2").replace(/`/g, "")
    const h = raw.match(/^#{1,6}\s+(.*)/)
    if (h) {
      y = ensure(doc, y + 1, 8)
      y = paragraph(doc, strip(h[1]), y, { size: 11, bold: true, color: INK })
      continue
    }
    const b = raw.match(/^\s*[-*+]\s+(.*)/)
    if (b) {
      y = ensure(doc, y, 5)
      doc.setFillColor(...BLUE)
      doc.circle(M + 2, y - 1.2, 0.7, "F")
      y = paragraph(doc, strip(b[1]), y, { indent: 5 })
      continue
    }
    const n = raw.match(/^\s*(\d+)[.)]\s+(.*)/)
    if (n) {
      y = ensure(doc, y, 5)
      doc.setFont("helvetica", "bold")
      doc.setFontSize(10)
      doc.setTextColor(...BLUE)
      doc.text(`${n[1]}.`, M + 0.5, y)
      y = paragraph(doc, strip(n[2]), y, { indent: 6 })
      continue
    }
    const whole = raw.match(/^\*\*(.+)\*\*:?$/)
    y = paragraph(doc, strip(raw), y, whole ? { bold: true, color: INK } : {})
  }
  return y
}

function scoreColor(s?: number): [number, number, number] {
  if (s == null) return [160, 168, 185]
  if (s >= 70) return [22, 128, 88]
  if (s >= 45) return [214, 140, 20]
  return [200, 45, 45]
}

function footer(doc: Doc, participant?: string) {
  const n = doc.getNumberOfPages()
  for (let i = 1; i <= n; i++) {
    doc.setPage(i)
    if (i === 1) continue
    doc.setDrawColor(...LINE)
    doc.line(M, H - 13, W - M, H - 13)
    doc.setFont("helvetica", "normal")
    doc.setFontSize(7.5)
    doc.setTextColor(...MUTED)
    doc.text(clean(`${SUITE.name}  |  ${SUITE.creditLong}`), M, H - 8.5)
    doc.text(clean(`${participant ? participant + "  |  " : ""}Page ${i} of ${n}`), W - M, H - 8.5, { align: "right" })
  }
}

function cover(doc: Doc, title: string, subtitle: string) {
  const { participant, results } = getSuiteState()
  doc.setFillColor(...INK)
  doc.rect(0, 0, W, H, "F")
  // gold rule and grid texture
  doc.setDrawColor(40, 50, 85)
  for (let x = 0; x < W; x += 12) doc.line(x, 0, x, H)
  doc.setFillColor(...GOLD)
  doc.rect(M, 62, 28, 1.6, "F")

  doc.setTextColor(214, 158, 46)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(10)
  doc.text(SUITE.name.toUpperCase(), M, 54, { charSpace: 1.2 })

  doc.setTextColor(255, 255, 255)
  doc.setFontSize(30)
  doc.text(doc.splitTextToSize(clean(title), W - 2 * M), M, 80)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(13)
  doc.setTextColor(200, 208, 230)
  doc.text(doc.splitTextToSize(clean(subtitle), W - 2 * M), M, 102)

  const done = Object.values(results).filter((r) => r?.status === "completed").length
  const rows: [string, string][] = [
    ["Prepared for", participant?.name ?? "Participant"],
    ["Organisation", participant?.organisation ?? "-"],
    ["Role", participant?.role || "-"],
    ["Cohort", participant?.cohort || "-"],
    ["Date", fmtDate()],
    ["Simulations completed", `${done} of ${MODULES.length}`],
  ]
  let y = 190
  rows.forEach(([k, v]) => {
    doc.setFontSize(8.5)
    doc.setTextColor(150, 160, 190)
    doc.text(k.toUpperCase(), M, y, { charSpace: 0.6 })
    doc.setFontSize(12)
    doc.setTextColor(255, 255, 255)
    doc.text(clean(v), M + 58, y)
    y += 10
  })
  doc.setFontSize(9)
  doc.setTextColor(214, 158, 46)
  doc.text(clean(SUITE.creditLong), M, H - 16)
}

function moduleSection(doc: Doc, autoTable: any, r: ModuleResult, startNewPage = true) {
  const mod = getModule(r.moduleId)!
  if (startNewPage) doc.addPage()
  // band
  doc.setFillColor(...INK)
  doc.rect(0, 0, W, 38, "F")
  doc.setFillColor(...GOLD)
  doc.rect(M, 30, 18, 1.2, "F")
  doc.setTextColor(214, 158, 46)
  doc.setFont("helvetica", "bold")
  doc.setFontSize(8.5)
  doc.text(clean(`MODULE ${mod.order}  |  ${mod.stage.toUpperCase()}`), M, 13, { charSpace: 0.8 })
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(18)
  doc.text(clean(mod.title), M, 23)
  doc.setFont("helvetica", "normal")
  doc.setFontSize(8.5)
  doc.setTextColor(190, 198, 222)
  doc.text(clean(mod.framework), M, 35.5 - 0.5 + 0)

  // score badge
  if (typeof r.score === "number") {
    const c = scoreColor(r.score)
    doc.setFillColor(...c)
    doc.roundedRect(W - M - 34, 9, 34, 20, 3, 3, "F")
    doc.setTextColor(255, 255, 255)
    doc.setFont("helvetica", "bold")
    doc.setFontSize(17)
    doc.text(String(Math.round(r.score)), W - M - 17, 20, { align: "center" })
    doc.setFontSize(6.5)
    doc.text(clean(mod.scoreLabel.toUpperCase()), W - M - 17, 25.5, { align: "center" })
  }

  let y = 50
  y = paragraph(doc, r.headline, y, { size: 12, bold: true, color: INK })
  doc.setFont("helvetica", "normal")
  doc.setFontSize(8)
  doc.setTextColor(...MUTED)
  doc.text(clean(`Status: ${r.status === "completed" ? "Completed" : "In progress"}  |  Last updated ${fmtDate(r.updatedAt)}`), M, y + 1)
  y += 7

  if (r.metrics?.length) {
    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M },
      head: [["Measure", "Result"]],
      body: r.metrics.map((m) => [clean(m.label), clean(m.value)]),
      theme: "grid",
      styles: { fontSize: 9, cellPadding: 2.2, lineColor: LINE, textColor: [40, 46, 70] },
      headStyles: { fillColor: BLUE, textColor: 255, fontStyle: "bold" },
      columnStyles: { 0: { cellWidth: 80, fontStyle: "bold" } },
      alternateRowStyles: { fillColor: [246, 248, 252] },
    })
    y = doc.lastAutoTable.finalY + 8
  }

  if (r.highlights?.length) {
    y = heading(doc, "Key findings", y, 12)
    y += 1
    for (const h of r.highlights) {
      y = ensure(doc, y, 6)
      doc.setFillColor(...GOLD)
      doc.rect(M + 0.5, y - 2.6, 1.6, 1.6, "F")
      y = paragraph(doc, h, y, { indent: 5 })
    }
    y += 3
  }

  for (const t of r.tables ?? []) {
    y = heading(doc, t.title, ensure(doc, y, 20), 11)
    autoTable(doc, {
      startY: y,
      margin: { left: M, right: M },
      head: [t.columns.map(clean)],
      body: t.rows.map((row) => row.map(clean)),
      theme: "striped",
      styles: { fontSize: 8.5, cellPadding: 2, textColor: [40, 46, 70], overflow: "linebreak" },
      headStyles: { fillColor: INK, textColor: 255 },
    })
    y = doc.lastAutoTable.finalY + 8
  }

  if (r.ai?.text) {
    y = ensure(doc, y, 24)
    doc.setFillColor(240, 243, 252)
    doc.setDrawColor(...BLUE)
    doc.rect(M, y - 5, W - 2 * M, 9, "F")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(10.5)
    doc.setTextColor(...BLUE)
    doc.text(clean(`AI strategic analysis${r.ai.source ? "  (" + (r.ai.source === "offline" ? "built-in analyst" : r.ai.source) + ")" : ""}`), M + 3, y + 1)
    y += 10
    y = markdown(doc, r.ai.text, y)
  }
  return y
}

function dashboardPage(doc: Doc, autoTable: any) {
  const { results, synthesis } = getSuiteState()
  doc.addPage()
  let y = heading(doc, "Strategic dashboard", 24, 20)
  y = paragraph(doc, SUITE.tagline, y + 1, { color: MUTED })
  y += 4

  const scored = MODULES.map((m) => ({ m, r: results[m.id] }))
  const vals = scored.filter((x) => typeof x.r?.score === "number").map((x) => x.r!.score!)
  const index = vals.length ? Math.round(vals.reduce((a, b) => a + b, 0) / vals.length) : null
  const done = scored.filter((x) => x.r?.status === "completed").length

  // KPI tiles
  const tiles: [string, string][] = [
    ["Strategy index", index == null ? "-" : `${index}/100`],
    ["Simulations completed", `${done}/${MODULES.length}`],
    ["AI analyses", String(scored.filter((x) => x.r?.ai).length)],
  ]
  const tw = (W - 2 * M - 8) / 3
  tiles.forEach(([k, v], i) => {
    const x = M + i * (tw + 4)
    doc.setFillColor(i === 0 ? 18 : 246, i === 0 ? 24 : 248, i === 0 ? 48 : 252)
    doc.roundedRect(x, y, tw, 24, 2.5, 2.5, "F")
    doc.setFont("helvetica", "bold")
    doc.setFontSize(18)
    doc.setTextColor(...(i === 0 ? ([255, 255, 255] as [number, number, number]) : INK))
    doc.text(v, x + 5, y + 12)
    doc.setFontSize(7.5)
    doc.setTextColor(...(i === 0 ? ([214, 158, 46] as [number, number, number]) : MUTED))
    doc.text(k.toUpperCase(), x + 5, y + 19, { charSpace: 0.5 })
  })
  y += 34

  // bar chart
  y = heading(doc, "Scores by simulation", y, 12)
  y += 2
  const labelW = 58
  const barW = W - 2 * M - labelW - 14
  scored.forEach(({ m, r }) => {
    doc.setFont("helvetica", "normal")
    doc.setFontSize(9)
    doc.setTextColor(...INK)
    doc.text(clean(`${m.order}. ${m.short}`), M, y + 3.6)
    doc.setFillColor(236, 239, 245)
    doc.roundedRect(M + labelW, y, barW, 5, 1.5, 1.5, "F")
    if (typeof r?.score === "number") {
      doc.setFillColor(...scoreColor(r.score))
      doc.roundedRect(M + labelW, y, Math.max(2, (barW * r.score) / 100), 5, 1.5, 1.5, "F")
      doc.setFont("helvetica", "bold")
      doc.text(String(Math.round(r.score)), W - M, y + 3.8, { align: "right" })
    } else {
      doc.setTextColor(...MUTED)
      doc.text(r ? "in progress" : "not started", W - M, y + 3.8, { align: "right" })
    }
    y += 9
  })
  y += 4

  autoTable(doc, {
    startY: y,
    margin: { left: M, right: M },
    head: [["#", "Simulation", "Stage", "Score", "Headline"]],
    body: scored.map(({ m, r }) => [
      m.order,
      clean(m.title),
      clean(m.stage),
      typeof r?.score === "number" ? Math.round(r.score) : "-",
      clean(r?.headline ?? "Not started"),
    ]),
    theme: "grid",
    styles: { fontSize: 8, cellPadding: 2, lineColor: LINE, textColor: [40, 46, 70] },
    headStyles: { fillColor: INK, textColor: 255 },
    columnStyles: { 0: { cellWidth: 8 }, 1: { cellWidth: 42, fontStyle: "bold" }, 2: { cellWidth: 28 }, 3: { cellWidth: 14, halign: "center" } },
  })

  if (synthesis?.text) {
    doc.addPage()
    let yy = heading(doc, "Board memo: the strategic picture", 24, 18)
    yy = paragraph(doc, `AI synthesis across all completed simulations, ${fmtDate(synthesis.at)}`, yy + 1, { color: MUTED, size: 9 })
    yy += 3
    markdown(doc, synthesis.text, yy)
  }
}

const safeName = (s: string) => clean(s).replace(/[^A-Za-z0-9 _-]+/g, "").trim().replace(/\s+/g, "_") || "Participant"

export async function downloadSuiteReport() {
  const { participant, results } = getSuiteState()
  const { doc, autoTable } = await newDoc()
  cover(doc, "Strategic Profile Report", "Results, scores and AI analysis from every simulation in the suite.")
  dashboardPage(doc, autoTable)
  for (const m of MODULES) {
    const r = results[m.id]
    if (r) moduleSection(doc, autoTable, r)
  }
  footer(doc, participant?.name)
  doc.save(`Strategic_Profile_${safeName(participant?.name ?? "")}.pdf`)
}

export async function downloadModuleReport(id: ModuleId) {
  const { participant, results } = getSuiteState()
  const r = results[id]
  if (!r) return false
  const mod = getModule(id)!
  const { doc, autoTable } = await newDoc()
  cover(doc, mod.title, mod.question)
  moduleSection(doc, autoTable, r)
  footer(doc, participant?.name)
  doc.save(`${safeName(mod.short)}_${safeName(participant?.name ?? "")}.pdf`)
  return true
}
