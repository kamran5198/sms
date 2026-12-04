"use client"

import { useState } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function Home() {
  const [isLoading, setIsLoading] = useState(false)

  const handleStartAssessment = () => {
    setIsLoading(true)
    // Navigation will happen via Link
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Quantum Logistics</h1>
              <p className="text-slate-600 dark:text-slate-400 mt-1">Competitive Advantage Simulator</p>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-6 text-balance">
              Assess Your Competitive Position
            </h2>
            <p className="text-lg text-slate-600 dark:text-slate-300 mb-8 leading-relaxed">
              Evaluate Quantum Logistics' competitive advantage across three strategic frameworks: Resource-Based View,
              Dynamic Capabilities, and Complex Adaptive Systems.
            </p>
            <div className="space-y-4 mb-8">
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-white text-sm font-bold">1</span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Resource-Based View (RBV)</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Analyze valuable, rare, inimitable, and organized resources
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-white text-sm font-bold">2</span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Dynamic Capabilities (DC)</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Evaluate sensing, seizing, transforming, and innovation capabilities
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0 mt-1">
                  <span className="text-white text-sm font-bold">3</span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">Complex Adaptive Systems (CAS)</h3>
                  <p className="text-slate-600 dark:text-slate-400 text-sm">
                    Assess coherence, learning, TOWS analysis, and management focus
                  </p>
                </div>
              </div>
            </div>
            <Link href="/sim/competitive-advantage/assessment">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white" disabled={isLoading}>
                {isLoading ? "Starting..." : "Start Assessment"}
              </Button>
            </Link>
          </div>

          {/* Right side - Feature cards */}
          <div className="grid grid-cols-1 gap-4">
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg">Comprehensive Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  12 strategic indicators across 3 frameworks with detailed questions and context
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg">AI-Powered Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  Get personalized strategic recommendations based on your assessment results
                </p>
              </CardContent>
            </Card>
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader>
                <CardTitle className="text-lg">Visual Dashboard</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  Interactive visualizations showing your competitive positioning
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-slate-600 dark:text-slate-400 text-sm">
            Strategic Business Unit Competitive Advantage Simulator
          </p>
        </div>
      </footer>
    </main>
  )
}
