"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import type { Question } from "@/modules/competitive-advantage/lib/types"
import ScaleSelector from "./scale-selector"

interface QuestionCardProps {
  question: Question
  score?: number
  onScoreChange: (score: number) => void
}

export default function QuestionCard({ question, score, onScoreChange }: QuestionCardProps) {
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
    <Card className={`border-2 ${frameworkColors[question.framework]}`}>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold ${frameworkBadgeColors[question.framework]}`}
              >
                {question.framework}
              </span>
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400">{question.indicator}</span>
            </div>
            <CardTitle className="text-xl">{question.question}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{question.description}</p>

        <div className="space-y-4">
          <label className="text-sm font-semibold text-slate-900 dark:text-white">
            Rate your response (1 = Strongly Disagree, 5 = Strongly Agree)
          </label>
          <ScaleSelector value={score} onChange={onScoreChange} />
        </div>
      </CardContent>
    </Card>
  )
}
