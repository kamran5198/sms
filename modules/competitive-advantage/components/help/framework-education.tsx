"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const frameworks = [
  {
    name: "Resource-Based View (RBV)",
    shortCode: "RBV",
    color: "bg-blue-50 dark:bg-blue-950 border-blue-200 dark:border-blue-800",
    badgeColor: "bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200",
    description:
      "The Resource-Based View focuses on the internal resources and capabilities that enable competitive advantage.",
    keyPoints: [
      "Valuable Resources: Do your resources enable strategies competitors cannot?",
      "Rare Resources: Are your key resources difficult for competitors to obtain?",
      "Inimitable Resources: How difficult would it be to copy your resources?",
      "Organized Resources: Are you structured to capture value from your resources?",
    ],
    example:
      "A company with proprietary technology, strong brand recognition, and talented engineers possesses valuable, rare, and inimitable resources that create competitive advantage.",
  },
  {
    name: "Dynamic Capabilities (DC)",
    shortCode: "DC",
    color: "bg-purple-50 dark:bg-purple-950 border-purple-200 dark:border-purple-800",
    badgeColor: "bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200",
    description:
      "Dynamic Capabilities emphasize your organization's ability to sense, seize, and transform in response to market changes.",
    keyPoints: [
      "Sensing: Can you identify market opportunities and threats?",
      "Seizing: How quickly can you mobilize resources to capture opportunities?",
      "Transforming: Can you reconfigure your resource base as markets evolve?",
      "Innovation: How strong is your ability to develop new capabilities?",
    ],
    example:
      "A company that quickly identifies emerging customer needs, rapidly develops new products, and continuously evolves its capabilities maintains competitive advantage in fast-changing markets.",
  },
  {
    name: "Complex Adaptive Systems (CAS)",
    shortCode: "CAS",
    color: "bg-emerald-50 dark:bg-emerald-950 border-emerald-200 dark:border-emerald-800",
    badgeColor: "bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-200",
    description:
      "Complex Adaptive Systems view organizations as interconnected systems that learn and adapt to maintain competitive advantage.",
    keyPoints: [
      "System Coherence: Are your strategy, structure, and culture aligned?",
      "Learning & Adaptation: How effectively do you learn and adapt?",
      "TOWS Analysis: Do you balance threats, opportunities, weaknesses, and strengths?",
      "Management Focus: How committed is leadership to competitive advantage?",
    ],
    example:
      "An organization with aligned strategy and culture, strong learning systems, and focused leadership can adapt to market changes while maintaining competitive advantage.",
  },
]

export default function FrameworkEducation() {
  return (
    <div className="space-y-6">
      {frameworks.map((framework) => (
        <Card key={framework.shortCode} className={`border-2 ${framework.color}`}>
          <CardHeader>
            <div className="flex items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${framework.badgeColor}`}>
                {framework.shortCode}
              </span>
              <CardTitle>{framework.name}</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-slate-600 dark:text-slate-400">{framework.description}</p>

            <div>
              <h4 className="font-semibold text-slate-900 dark:text-white mb-3">Key Indicators:</h4>
              <ul className="space-y-2">
                {framework.keyPoints.map((point, idx) => (
                  <li key={idx} className="flex gap-3 text-slate-600 dark:text-slate-400">
                    <span className="text-slate-400 dark:text-slate-600 flex-shrink-0">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-lg">
              <p className="text-sm text-slate-700 dark:text-slate-300">
                <span className="font-semibold">Example:</span> {framework.example}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
