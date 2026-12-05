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
              <span className="text-sm font-medium text-muted-foreground">{question.indicator}</span>
            </div>
            <CardTitle className="text-xl">{question.question}</CardTitle>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="text-muted-foreground leading-relaxed">{question.description}</p>

        <div className="space-y-4">
          <label className="text-sm font-semibold text-foreground">
            Rate your response (1 = Strongly Disagree, 5 = Strongly Agree)
          </label>
          <ScaleSelector value={score} onChange={onScoreChange} />
        </div>
      </CardContent>
    </Card>
  )
}
