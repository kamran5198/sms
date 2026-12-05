"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { clearResult } from "@/lib/suite/store"
import { Button } from "@/components/ui/button"
import { ASSESSMENT_QUESTIONS } from "@/modules/competitive-advantage/lib/types"
import { trackAssessmentStart, trackAssessmentComplete } from "@/modules/competitive-advantage/lib/analytics"
import QuestionCard from "@/modules/competitive-advantage/components/assessment/question-card"
import ProgressBar from "@/modules/competitive-advantage/components/assessment/progress-bar"

export default function AssessmentPage() {
  const router = useRouter()
  const [responses, setResponses] = useState<Record<string, number>>({})
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [hasTrackedStart, setHasTrackedStart] = useState(false)

  useEffect(() => {
    if (!hasTrackedStart) {
      trackAssessmentStart()
      setHasTrackedStart(true)
    }
  }, [hasTrackedStart])

  const currentQuestion = ASSESSMENT_QUESTIONS[currentQuestionIndex]
  const totalQuestions = ASSESSMENT_QUESTIONS.length
  const answeredQuestions = Object.keys(responses).length
  const progress = (answeredQuestions / totalQuestions) * 100

  const handleScoreChange = (questionId: string, score: number) => {
    setResponses((prev) => ({
      ...prev,
      [questionId]: score,
    }))
  }

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleSubmit = () => {
    trackAssessmentComplete(responses)
    clearResult("competitive-advantage")
    localStorage.setItem("stratsim:state:ca:responses", JSON.stringify(responses))
    router.push("/sim/competitive-advantage/results")
  }

  const isCurrentQuestionAnswered = responses[currentQuestion.id] !== undefined
  const allQuestionsAnswered = answeredQuestions === totalQuestions

  return (
    <main className="min-h-screen bg-gradient-to-br from-background to-muted/40">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-[57px] z-30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-foreground">Assessment</h1>
            <span className="text-sm text-muted-foreground">
              Question {currentQuestionIndex + 1} of {totalQuestions}
            </span>
          </div>
          <ProgressBar current={answeredQuestions} total={totalQuestions} />
        </div>
      </header>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="animate-in fade-in duration-300">
          <QuestionCard
            question={currentQuestion}
            score={responses[currentQuestion.id]}
            onScoreChange={(score) => handleScoreChange(currentQuestion.id, score)}
          />
        </div>

        {/* Navigation */}
        <div className="mt-8 flex items-center justify-between gap-4">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="border-border bg-transparent"
          >
            Previous
          </Button>

          <div className="flex gap-2">
            {ASSESSMENT_QUESTIONS.map((q, idx) => (
              <button
                key={q.id}
                onClick={() => setCurrentQuestionIndex(idx)}
                className={`w-8 h-8 rounded text-sm font-medium transition-colors ${
                  responses[q.id] !== undefined
                    ? "bg-primary text-white"
                    : idx === currentQuestionIndex
                      ? "bg-border text-foreground"
                      : "bg-muted text-muted-foreground hover:bg-border"                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          {currentQuestionIndex === totalQuestions - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={!allQuestionsAnswered}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Submit Assessment
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!isCurrentQuestionAnswered}
              className="bg-primary hover:bg-primary/90 text-white"
            >
              Next
            </Button>
          )}
        </div>
      </section>
    </main>
  )
}
