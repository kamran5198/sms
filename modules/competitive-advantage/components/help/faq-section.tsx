"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"

const faqs = [
  {
    question: "What is competitive advantage?",
    answer:
      "Competitive advantage is the ability of a company to create value for customers in ways that competitors cannot replicate. It allows a company to outperform competitors and achieve superior profitability.",
  },
  {
    question: "Why use multiple frameworks?",
    answer:
      "Each framework provides a different perspective on competitive advantage. Using multiple frameworks gives a more comprehensive understanding of your competitive position and helps identify improvement opportunities across different dimensions.",
  },
  {
    question: "How long does the assessment take?",
    answer:
      "The assessment typically takes 15-20 minutes to complete. You'll answer 12 questions (4 per framework) on a 1-5 scale, with detailed descriptions to guide your responses.",
  },
  {
    question: "Can I retake the assessment?",
    answer:
      "Yes, you can retake the assessment at any time. This is useful for tracking progress over time or reassessing after implementing strategic changes.",
  },
  {
    question: "How are scores calculated?",
    answer:
      "Scores are calculated by averaging your responses across each framework. Each framework has 4 indicators, and your score reflects your performance across these indicators on a 0-100% scale.",
  },
  {
    question: "What should I do with my results?",
    answer:
      "Use your results to identify strengths to leverage and areas for improvement. The AI-generated insights provide specific recommendations for strategic action based on your assessment scores.",
  },
]

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <div className="space-y-3">
      {faqs.map((faq, idx) => (
        <Card
          key={idx}
          className="border-slate-200 dark:border-slate-800 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
        >
          <button
            onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
            className="w-full text-left p-4 flex items-center justify-between"
          >
            <h3 className="font-semibold text-slate-900 dark:text-white">{faq.question}</h3>
            <span
              className={`text-slate-600 dark:text-slate-400 transition-transform ${
                openIndex === idx ? "rotate-180" : ""
              }`}
            >
              ▼
            </span>
          </button>
          {openIndex === idx && (
            <CardContent className="pt-0 pb-4">
              <p className="text-slate-600 dark:text-slate-400">{faq.answer}</p>
            </CardContent>
          )}
        </Card>
      ))}
    </div>
  )
}
