"use client"

import { reportResult, type ReportTable } from "@/lib/suite/store"

export type ToolKey = "SWOT" | "IFE" | "EFE" | "CPM" | "BCG" | "SPACE" | "QSPM"
export const TOOL_ORDER: ToolKey[] = ["SWOT", "IFE", "EFE", "CPM", "BCG", "SPACE", "QSPM"]

interface ToolSummary {
  headline: string
  metric: string
  highlights?: string[]
  table?: ReportTable
  ai?: { text: string; source?: string }
}

const KEY = "stratsim:state:matrix-lab:tools"
type Tools = Partial<Record<ToolKey, ToolSummary>>

function load(): Tools {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "{}")
  } catch {
    return {}
  }
}

export function getTools(): Tools {
  return typeof window === "undefined" ? {} : load()
}

function publish(tools: Tools) {
  try {
    localStorage.setItem(KEY, JSON.stringify(tools))
  } catch {}
  window.dispatchEvent(new Event("matrix-lab-tools"))
  const done = TOOL_ORDER.filter((k) => tools[k])
  if (!done.length) return
  const ai = done
    .filter((k) => tools[k]!.ai?.text)
    .map((k) => `### ${k}\n${tools[k]!.ai!.text}`)
    .join("\n\n")
  const sources = [...new Set(done.map((k) => tools[k]!.ai?.source).filter(Boolean))]
  reportResult("matrix-lab", {
    status: done.length >= 5 ? "completed" : "in-progress",
    score: Math.round((done.length / TOOL_ORDER.length) * 100),
    headline: `${done.length} of 7 tools completed. ${done
      .filter((k) => k !== "SWOT")
      .map((k) => tools[k]!.metric)
      .join("; ")}`.trim(),
    metrics: [
      { label: "Toolkit coverage (0-100)", value: Math.round((done.length / TOOL_ORDER.length) * 100) },
      ...done.map((k) => ({ label: k, value: tools[k]!.metric })),
    ],
    highlights: done.flatMap((k) => [`${k}: ${tools[k]!.headline}`, ...(tools[k]!.highlights ?? []).slice(0, 2)]),
    tables: done.map((k) => tools[k]!.table).filter(Boolean) as ReportTable[],
    ...(ai ? { ai: { text: ai, source: sources.join(", ") } } : {}),
  })
}

export function reportTool(key: ToolKey, s: Omit<ToolSummary, "ai">) {
  const tools = load()
  tools[key] = { ...s, ai: tools[key]?.ai }
  publish(tools)
}

export function reportToolAI(key: ToolKey, text: string, source?: string) {
  const tools = load()
  if (!tools[key]) tools[key] = { headline: "AI recommendation generated", metric: "AI analysed" }
  tools[key]!.ai = { text, source }
  publish(tools)
}

export const n2 = (v: number) => (Math.round(v * 100) / 100).toFixed(2)
