"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { FrameworkAnalysis } from "@/modules/competitive-advantage/lib/calculations"

interface IndicatorBreakdownProps {
  framework: FrameworkAnalysis
}

export default function IndicatorBreakdown({ framework }: IndicatorBreakdownProps) {
  const frameworkColors = {
    RBV: "bg-blue-50 border-blue-200",
    DC: "bg-purple-50 border-purple-200",
    CAS: "bg-emerald-50 border-emerald-200",
  }

  const frameworkBadgeColors = {
    RBV: "bg-blue-100 text-blue-800",
    DC: "bg-purple-100 text-purple-800",
    CAS: "bg-emerald-100 text-emerald-800",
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
                <span className="font-medium text-foreground">{indicator.indicator}</span>
                <span className="text-sm font-semibold text-muted-foreground">
                  {indicator.percentage.toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-slate-400 to-slate-500 transition-all duration-500"
                  style={{ width: `${indicator.percentage}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {indicator.score} / {indicator.maxScore} points
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
