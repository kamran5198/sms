"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"

const glossaryTerms = [
  {
    term: "Competitive Advantage",
    definition:
      "The ability to create value for customers in ways that competitors cannot replicate, resulting in superior profitability.",
  },
  {
    term: "Resource-Based View",
    definition:
      "A strategic framework that emphasizes internal resources and capabilities as the primary source of competitive advantage.",
  },
  {
    term: "Dynamic Capabilities",
    definition:
      "The ability to sense market changes, seize opportunities, and transform organizational resources to maintain competitive advantage.",
  },
  {
    term: "Complex Adaptive Systems",
    definition:
      "A framework viewing organizations as interconnected systems that learn and adapt to maintain competitive advantage through coherence and focus.",
  },
  {
    term: "VRIO Framework",
    definition:
      "Part of RBV analysis: Valuable, Rare, Inimitable, and Organized resources that create sustainable competitive advantage.",
  },
  {
    term: "Sensing",
    definition:
      "The capability to identify and interpret market opportunities and threats through scanning and analysis.",
  },
  {
    term: "Seizing",
    definition: "The capability to mobilize resources and make decisions to capture identified market opportunities.",
  },
  {
    term: "Transforming",
    definition:
      "The capability to reconfigure and evolve organizational resources and capabilities in response to market changes.",
  },
  {
    term: "System Coherence",
    definition: "The alignment and integration of strategy, structure, culture, and processes within an organization.",
  },
  {
    term: "TOWS Analysis",
    definition:
      "Strategic analysis examining Threats, Opportunities, Weaknesses, and Strengths to inform strategic positioning.",
  },
]

export default function GlossarySection() {
  const [searchTerm, setSearchTerm] = useState("")
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null)

  const filteredTerms = glossaryTerms.filter(
    (item) =>
      item.term.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.definition.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-4">
      <input
        type="text"
        placeholder="Search glossary..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="w-full px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
      />

      <div className="space-y-2">
        {filteredTerms.map((item, idx) => (
          <Card
            key={idx}
            className="border-slate-200 dark:border-slate-800 cursor-pointer hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
          >
            <button
              onClick={() => setExpandedIndex(expandedIndex === idx ? null : idx)}
              className="w-full text-left p-4 flex items-center justify-between"
            >
              <h3 className="font-semibold text-slate-900 dark:text-white">{item.term}</h3>
              <span
                className={`text-slate-600 dark:text-slate-400 transition-transform ${
                  expandedIndex === idx ? "rotate-180" : ""
                }`}
              >
                ▼
              </span>
            </button>
            {expandedIndex === idx && (
              <CardContent className="pt-0 pb-4">
                <p className="text-slate-600 dark:text-slate-400">{item.definition}</p>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      {filteredTerms.length === 0 && (
        <div className="text-center py-8">
          <p className="text-slate-600 dark:text-slate-400">No terms found matching your search.</p>
        </div>
      )}
    </div>
  )
}
