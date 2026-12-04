import { ASSESSMENT_QUESTIONS } from "./types"

export interface FrameworkAnalysis {
  framework: "RBV" | "DC" | "CAS"
  name: string
  score: number
  maxScore: number
  percentage: number
  indicators: IndicatorScore[]
}

export interface IndicatorScore {
  indicator: string
  score: number
  maxScore: number
  percentage: number
}

export function calculateScores(responses: Record<string, number>): FrameworkAnalysis[] {
  const frameworks: Record<string, FrameworkAnalysis> = {
    RBV: {
      framework: "RBV",
      name: "Resource-Based View",
      score: 0,
      maxScore: 0,
      percentage: 0,
      indicators: [],
    },
    DC: {
      framework: "DC",
      name: "Dynamic Capabilities",
      score: 0,
      maxScore: 0,
      percentage: 0,
      indicators: [],
    },
    CAS: {
      framework: "CAS",
      name: "Complex Adaptive Systems",
      score: 0,
      maxScore: 0,
      percentage: 0,
      indicators: [],
    },
  }

  // Group questions by framework and indicator
  const groupedQuestions: Record<string, Record<string, typeof ASSESSMENT_QUESTIONS>> = {
    RBV: {},
    DC: {},
    CAS: {},
  }

  ASSESSMENT_QUESTIONS.forEach((q) => {
    if (!groupedQuestions[q.framework][q.indicator]) {
      groupedQuestions[q.framework][q.indicator] = []
    }
    groupedQuestions[q.framework][q.indicator].push(q)
  })

  // Calculate scores for each framework
  Object.entries(frameworks).forEach(([frameworkKey, framework]) => {
    const indicators = groupedQuestions[frameworkKey]

    Object.entries(indicators).forEach(([indicatorName, questions]) => {
      const indicatorScores = questions.map((q) => responses[q.id] || 0).filter((score) => score > 0)

      const indicatorScore = indicatorScores.reduce((a, b) => a + b, 0)
      const indicatorMax = questions.length * 5

      framework.indicators.push({
        indicator: indicatorName,
        score: indicatorScore,
        maxScore: indicatorMax,
        percentage: indicatorMax > 0 ? (indicatorScore / indicatorMax) * 100 : 0,
      })

      framework.score += indicatorScore
      framework.maxScore += indicatorMax
    })

    framework.percentage = framework.maxScore > 0 ? (framework.score / framework.maxScore) * 100 : 0
  })

  return Object.values(frameworks)
}

export function getPerformanceLevel(percentage: number): string {
  if (percentage >= 80) return "Excellent"
  if (percentage >= 60) return "Good"
  if (percentage >= 40) return "Fair"
  return "Needs Improvement"
}

export function getPerformanceColor(percentage: number): string {
  if (percentage >= 80) return "text-emerald-600 dark:text-emerald-400"
  if (percentage >= 60) return "text-blue-600 dark:text-blue-400"
  if (percentage >= 40) return "text-amber-600 dark:text-amber-400"
  return "text-red-600 dark:text-red-400"
}

export function getPerformanceBgColor(percentage: number): string {
  if (percentage >= 80) return "bg-emerald-50 dark:bg-emerald-950"
  if (percentage >= 60) return "bg-blue-50 dark:bg-blue-950"
  if (percentage >= 40) return "bg-amber-50 dark:bg-amber-950"
  return "bg-red-50 dark:bg-red-950"
}
