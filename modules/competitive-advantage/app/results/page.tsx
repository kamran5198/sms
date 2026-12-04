"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { reportResult } from "@/lib/suite/store"
import { calculateScores, type FrameworkAnalysis } from "@/modules/competitive-advantage/lib/calculations"
import { trackResultsViewed, trackAssessmentRetaken } from "@/modules/competitive-advantage/lib/analytics"
import FrameworkCard from "@/modules/competitive-advantage/components/results/framework-card"
import ScoreChart from "@/modules/competitive-advantage/components/results/score-chart"
import IndicatorBreakdown from "@/modules/competitive-advantage/components/results/indicator-breakdown"
import AIInsights from "@/modules/competitive-advantage/components/results/ai-insights"
import ExportResults from "@/modules/competitive-advantage/components/results/export-results"

export default function ResultsPage() {
  const [scores, setScores] = useState<FrameworkAnalysis[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const responses = localStorage.getItem("stratsim:state:ca:responses")
    if (responses) {
      const parsed = JSON.parse(responses)
      const calculated = calculateScores(parsed)
      setScores(calculated)
      const overallScore = calculated.reduce((sum, f) => sum + f.percentage, 0) / calculated.length
      trackResultsViewed(overallScore)
      const inds = calculated.flatMap((f) => f.indicators.map((i) => ({ ...i, fw: f.name })))
      const sorted = [...inds].sort((a, b) => b.percentage - a.percentage)
      const top = [...calculated].sort((a, b) => b.percentage - a.percentage)
      reportResult("competitive-advantage", {
        score: overallScore,
        headline: `Overall competitive position ${overallScore.toFixed(1)}%. Strongest lens: ${top[0].name} (${top[0].percentage.toFixed(0)}%); weakest: ${top[top.length - 1].name} (${top[top.length - 1].percentage.toFixed(0)}%).`,
        metrics: [
          { label: "Competitive position (0-100)", value: overallScore.toFixed(1) },
          ...calculated.map((f) => ({ label: `${f.name}`, value: `${f.percentage.toFixed(1)}%` })),
        ],
        highlights: [
          ...sorted.slice(0, 3).map((i) => `Strength: ${i.indicator} (${i.fw}, ${i.percentage.toFixed(0)}%)`),
          ...sorted.slice(-3).reverse().map((i) => `Gap: ${i.indicator} (${i.fw}, ${i.percentage.toFixed(0)}%)`),
        ],
        tables: [{ title: "Indicator scores", columns: ["Framework", "Indicator", "Score"], rows: inds.map((i) => [i.fw, i.indicator, `${i.percentage.toFixed(0)}%`]) }],
      })
    }
    setLoading(false)
  }, [])

  const handleRetakeAssessment = () => {
    trackAssessmentRetaken()
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-slate-300 dark:border-slate-700 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Loading results...</p>
        </div>
      </main>
    )
  }

  if (scores.length === 0) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
        <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Assessment Results</h1>
          </div>
        </header>
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <Card className="border-slate-200 dark:border-slate-800">
            <CardContent className="pt-6 text-center">
              <p className="text-slate-600 dark:text-slate-400 mb-4">No assessment data found.</p>
              <Link href="/sim/competitive-advantage/assessment">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">Start Assessment</Button>
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>
    )
  }

  const overallScore = scores.reduce((sum, f) => sum + f.percentage, 0) / scores.length

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Assessment Results</h1>
              <p className="text-slate-600 dark:text-slate-400 mt-1">Quantum Logistics Competitive Analysis</p>
            </div>
            <div className="flex gap-2">
              <Link href="/sim/competitive-advantage/assessment" onClick={handleRetakeAssessment}>
                <Button variant="outline" className="border-slate-200 dark:border-slate-800 bg-transparent">
                  Retake Assessment
                </Button>
              </Link>
              <Link href="/sim/competitive-advantage">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">Home</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Overall Score */}
        <Card className="mb-8 border-slate-200 dark:border-slate-800 bg-gradient-to-br from-blue-50 to-slate-50 dark:from-blue-950 dark:to-slate-950 animate-in fade-in slide-in-from-top-4 duration-500">
          <CardHeader>
            <CardTitle>Overall Competitive Position</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 dark:text-slate-400 mb-2">Average Score Across All Frameworks</p>
                <p className="text-5xl font-bold text-blue-600 dark:text-blue-400">{overallScore.toFixed(1)}%</p>
              </div>
              <div className="w-32 h-32 rounded-full border-8 border-slate-200 dark:border-slate-800 flex items-center justify-center bg-white dark:bg-slate-900">
                <div className="text-center">
                  <p className="text-3xl font-bold text-slate-900 dark:text-white">{Math.round(overallScore)}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">percentile</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Framework Scores */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 animate-in fade-in slide-in-from-top-4 duration-500 delay-100">
          {scores.map((framework) => (
            <FrameworkCard key={framework.framework} framework={framework} />
          ))}
        </div>

        {/* Score Chart */}
        <Card className="mb-8 border-slate-200 dark:border-slate-800 animate-in fade-in slide-in-from-top-4 duration-500 delay-200">
          <CardHeader>
            <CardTitle>Framework Comparison</CardTitle>
          </CardHeader>
          <CardContent>
            <ScoreChart frameworks={scores} />
          </CardContent>
        </Card>

        <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500 delay-300">
          <AIInsights frameworks={scores} overallScore={overallScore} />
        </div>

        {/* Export Section */}
        <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500 delay-400">
          <ExportResults frameworks={scores} overallScore={overallScore} />
        </div>

        {/* Detailed Breakdown */}
        <div className="space-y-6 animate-in fade-in slide-in-from-top-4 duration-500 delay-500">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Detailed Analysis</h2>
          {scores.map((framework) => (
            <IndicatorBreakdown key={framework.framework} framework={framework} />
          ))}
        </div>

        {/* Next Steps */}
        <Card className="mt-8 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 animate-in fade-in slide-in-from-top-4 duration-500 delay-600">
          <CardHeader>
            <CardTitle>Next Steps</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-slate-600 dark:text-slate-400">
              Based on your assessment results, consider the following actions:
            </p>
            <ul className="space-y-2 text-slate-600 dark:text-slate-400">
              <li className="flex gap-3">
                <span className="text-blue-600 dark:text-blue-400 font-bold">1.</span>
                <span>Review areas with lower scores for improvement opportunities</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 dark:text-blue-400 font-bold">2.</span>
                <span>Leverage your strengths to build competitive moats</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 dark:text-blue-400 font-bold">3.</span>
                <span>Develop action plans for capability enhancement</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
