"use client"

import { useEffect, useState } from "react"
import { askAI, sourceLabel } from "@/lib/suite/ai"
import { attachAI, getSuiteState } from "@/lib/suite/store"
import { Markdown } from "@/components/suite/markdown"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { FrameworkAnalysis } from "@/modules/competitive-advantage/lib/calculations"

interface AIInsightsProps {
  frameworks: FrameworkAnalysis[]
  overallScore: number
}

export default function AIInsights({ frameworks, overallScore }: AIInsightsProps) {
  const [analysis, setAnalysis] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>("")
  const [source, setSource] = useState<string>()
  const [force, setForce] = useState(0)

  useEffect(() => {
    const generateAnalysis = async () => {
      try {
        setLoading(true)
        const saved = getSuiteState().results["competitive-advantage"]?.ai
        if (saved?.text && !force) {
          setAnalysis(saved.text)
          setSource(saved.source)
          return
        }
        const a = await askAI({ task: "competitive-advantage", payload: { frameworks, overallScore } })
        attachAI("competitive-advantage", a.text, a.source)
        setAnalysis(a.text)
        setSource(a.source)
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred")
      } finally {
        setLoading(false)
      }
    }

    generateAnalysis()
  }, [frameworks, overallScore, force])

  return (
    <Card className="border-slate-200 dark:border-slate-800 bg-gradient-to-br from-indigo-50 to-slate-50 dark:from-indigo-950 dark:to-slate-950">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
            <span className="text-white text-sm font-bold">✨</span>
          </div>
          <CardTitle>AI-Powered Strategic Insights</CardTitle>
          {!loading && (
            <button onClick={() => setForce((f) => f + 1)} className="ml-auto rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-white">
              Regenerate
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-5/6" />
            <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded animate-pulse w-4/6" />
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
          </div>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <Markdown>{analysis}</Markdown>
            <p className="mt-3 text-[11px] text-slate-500">Source: {sourceLabel(source)}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
