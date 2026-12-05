"use client"

import { useEffect, useState } from "react"
import { askAI, sourceLabel } from "@/lib/suite/ai"
import { attachSectionAI, getSuiteState } from "@/lib/suite/store"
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
        const saved = getSuiteState().results["competitive-advantage"]?.sections?.find((x) => x.id === "ai-insights")?.ai
        if (saved?.text && !force) {
          setAnalysis(saved.text)
          setSource(saved.source)
          return
        }
        const a = await askAI({ task: "competitive-advantage", payload: { frameworks, overallScore } })
        attachSectionAI("competitive-advantage", "ai-insights", "AI strategic insights", a.text, a.source)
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
    <Card className="border-border bg-gradient-to-br from-indigo-50 to-background">
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
            <span className="text-foreground text-sm font-bold">✨</span>
          </div>
          <CardTitle>AI-Powered Strategic Insights</CardTitle>
          {!loading && (
            <button onClick={() => setForce((f) => f + 1)} className="ml-auto rounded-md border border-border px-3 py-1.5 text-xs font-medium text-foreground/80 hover:bg-card">
              Regenerate
            </button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-3">
            <div className="h-4 bg-muted rounded animate-pulse" />
            <div className="h-4 bg-muted rounded animate-pulse w-5/6" />
            <div className="h-4 bg-muted rounded animate-pulse w-4/6" />
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        ) : (
          <div className="prose prose-sm dark:prose-invert max-w-none">
            <Markdown>{analysis}</Markdown>
            <p className="mt-3 text-[11px] text-muted-foreground">Source: {sourceLabel(source)}</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
