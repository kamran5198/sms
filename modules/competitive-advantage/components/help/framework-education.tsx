"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

const frameworks = [
  {
    name: "Resource-Based View (RBV)",
    shortCode: "RBV",
    color: "bg-blue-50 border-blue-200",
    badgeColor: "bg-blue-100 text-blue-800",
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
    color: "bg-purple-50 border-purple-200",
    badgeColor: "bg-purple-100 text-purple-800",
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
    color: "bg-emerald-50 border-emerald-200",
    badgeColor: "bg-emerald-100 text-emerald-800",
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
            <p className="text-muted-foreground">{framework.description}</p>

            <div>
              <h4 className="font-semibold text-foreground mb-3">Key Indicators:</h4>
              <ul className="space-y-2">
                {framework.keyPoints.map((point, idx) => (
                  <li key={idx} className="flex gap-3 text-muted-foreground">
                    <span className="text-muted-foreground flex-shrink-0">•</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm text-foreground/80">
                <span className="font-semibold">Example:</span> {framework.example}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
