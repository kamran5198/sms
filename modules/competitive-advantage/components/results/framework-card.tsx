"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getPerformanceLevel, getPerformanceColor, getPerformanceBgColor } from "@/modules/competitive-advantage/lib/calculations"
import type { FrameworkAnalysis } from "@/modules/competitive-advantage/lib/calculations"

interface FrameworkCardProps {
  framework: FrameworkAnalysis
}

export default function FrameworkCard({ framework }: FrameworkCardProps) {
  const performanceLevel = getPerformanceLevel(framework.percentage)
  const performanceColor = getPerformanceColor(framework.percentage)
  const performanceBg = getPerformanceBgColor(framework.percentage)

  const frameworkColors = {
    RBV: "border-blue-200 dark:border-blue-800",
    DC: "border-purple-200 dark:border-purple-800",
    CAS: "border-emerald-200 dark:border-emerald-800",
  }

  return (
    <Card className={`border-2 ${frameworkColors[framework.framework]}`}>
      <CardHeader>
        <CardTitle className="text-lg">{framework.name}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className={`p-4 rounded-lg ${performanceBg}`}>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Performance Level</p>
          <p className={`text-2xl font-bold ${performanceColor}`}>{performanceLevel}</p>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-slate-900 dark:text-white">Score</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {framework.percentage.toFixed(1)}%
            </span>
          </div>
          <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-blue-500 to-blue-600 transition-all duration-500"
              style={{ width: `${framework.percentage}%` }}
            />
          </div>
        </div>

        <div className="text-xs text-slate-600 dark:text-slate-400">
          <p>
            {framework.score} / {framework.maxScore} points
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
