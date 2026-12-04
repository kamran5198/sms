"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { FrameworkAnalysis } from "@/modules/competitive-advantage/lib/calculations"

interface IndicatorBreakdownProps {
  framework: FrameworkAnalysis
}

export default function IndicatorBreakdown({ framework }: IndicatorBreakdownProps) {
  const frameworkColors = {
    RBV: "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800",
    DC: "bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800",
    CAS: "bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800",
  }

  const frameworkBadgeColors = {
    RBV: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
    DC: "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200",
    CAS: "bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200",
  }

  return (
    <Card className={`border-2 ${frameworkColors[framework.framework]}`}>
      <CardHeader>
        <div className="flex items-center gap-2">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${frameworkBadgeColors[framework.framework]}`}>
            {framework.framework}
          </span>
          <CardTitle>{framework.name}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {framework.indicators.map((indicator) => (
            <div key={indicator.indicator} className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-slate-900 dark:text-white">{indicator.indicator}</span>
                <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                  {indicator.percentage.toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-slate-400 to-slate-500 dark:from-slate-600 dark:to-slate-700 transition-all duration-500"
                  style={{ width: `${indicator.percentage}%` }}
                />
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {indicator.score} / {indicator.maxScore} points
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
