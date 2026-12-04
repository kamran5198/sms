"use client"

import { offlineAnalyst } from "./ai-prompts"

export interface AIAnswer {
  text: string
  source: "gemini" | "groq" | "offline" | string
}

/** Ask the suite's AI endpoint. Never throws: falls back to the offline analyst. */
export async function askAI(opts: { task: string; payload?: unknown; prompt?: string; system?: string }): Promise<AIAnswer> {
  try {
    const r = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(opts),
    })
    if (!r.ok) throw new Error(String(r.status))
    const j = await r.json()
    return { text: j.text, source: j.source }
  } catch {
    return { text: offlineAnalyst(opts.task, opts.payload), source: "offline" }
  }
}

/**
 * Compatibility shim for modules first built on Supabase edge functions.
 * supabase.functions.invoke(name, { body }) now routes to /api/ai.
 */
const FN_KEYS: Record<string, string> = {
  "analyze-pestle": "analysis",
  "strategic-ai": "recommendation",
  "generate-optimization-suggestions": "suggestions",
}

export const supabase = {
  functions: {
    async invoke(name: string, { body }: { body: any }) {
      let task = name
      let payload = body
      if (name === "analyze-pestle") task = "pestle"
      if (name === "strategic-ai") {
        task = `matrix:${body?.tool}`
        payload = body?.data
      }
      if (name === "generate-optimization-suggestions") task = "value-chain"
      const a = await askAI({ task, payload })
      return { data: { [FN_KEYS[name] ?? "text"]: a.text, source: a.source }, error: null as null | Error }
    },
  },
}

export const sourceLabel = (s?: string) =>
  s === "gemini" ? "Google Gemini" : s === "groq" ? "Groq Llama" : s === "offline" ? "Built-in analyst" : "AI"
