"use client"

import { reportResult, type ReportTable } from "@/lib/suite/store"

export type ToolKey = "SWOT" | "IFE" | "EFE" | "CPM" | "BCG" | "SPACE" | "QSPM"
export const TOOL_ORDER: ToolKey[] = ["SWOT", "IFE", "EFE", "CPM", "BCG", "SPACE", "QSPM"]
export const TITLES: Record<ToolKey, string> = {
  SWOT: "SWOT analysis",
  IFE: "IFE matrix: internal factors",
  EFE: "EFE matrix: external factors",
  CPM: "Competitive Profile Matrix",
  BCG: "BCG growth-share matrix",
  SPACE: "SPACE matrix",
  QSPM: "QSPM: strategy choice",
}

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
    keepSections: [],
    sections: done.map((k) => ({
      id: k.toLowerCase(),
      title: TITLES[k],
      headline: tools[k]!.headline,
      metrics: [{ label: k, value: tools[k]!.metric }],
      highlights: tools[k]!.highlights,
      tables: tools[k]!.table ? [tools[k]!.table!] : [],
      ai: tools[k]!.ai,
    })),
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
