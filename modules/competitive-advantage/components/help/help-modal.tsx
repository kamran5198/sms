"use client"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface HelpModalProps {
  isOpen: boolean
  onClose: () => void
  frameworkType?: "RBV" | "DC" | "CAS"
}

const frameworkHelp = {
  RBV: {
    title: "Resource-Based View (RBV)",
    description:
      "This framework assesses whether your organization possesses valuable, rare, inimitable, and organized resources that create competitive advantage.",
    tips: [
      "Consider both tangible resources (technology, facilities) and intangible resources (brand, knowledge)",
      "Think about what makes your resources difficult for competitors to replicate",
      "Evaluate how well your organization is structured to leverage these resources",
    ],
  },
  DC: {
    title: "Dynamic Capabilities (DC)",
    description:
      "This framework evaluates your organization's ability to sense market changes, seize opportunities, and transform your capabilities.",
    tips: [
      "Consider how quickly you identify market trends and customer needs",
      "Reflect on your decision-making speed and resource allocation processes",
      "Think about your organization's ability to innovate and evolve",
    ],
  },
  CAS: {
    title: "Complex Adaptive Systems (CAS)",
    description:
      "This framework assesses how well your organization functions as an integrated system that learns and adapts.",
    tips: [
      "Evaluate the alignment between your strategy, structure, and culture",
      "Consider your organization's learning mechanisms and feedback loops",
      "Reflect on leadership commitment to competitive advantage",
    ],
  },
}

export default function HelpModal({ isOpen, onClose, frameworkType }: HelpModalProps) {
  if (!isOpen) return null

  const help = frameworkType ? frameworkHelp[frameworkType] : null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md border-slate-200 dark:border-slate-800">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>{help?.title || "Help"}</CardTitle>
            <button
              onClick={onClose}
              className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            >
              ✕
            </button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {help && (
            <>
              <p className="text-slate-600 dark:text-slate-400">{help.description}</p>
              <div>
                <h4 className="font-semibold text-slate-900 dark:text-white mb-2">Tips:</h4>
                <ul className="space-y-2">
                  {help.tips.map((tip, idx) => (
                    <li key={idx} className="flex gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <span className="text-blue-600 dark:text-blue-400 flex-shrink-0">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <Button onClick={onClose} className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                Got it
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
