"use client"

import { useState } from "react"
import { useGame } from "@/modules/strategic-thinking/lib/game-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Loader2, Sparkles, AlertCircle, CheckCircle2 } from "lucide-react"
import { askAI } from "@/lib/suite/ai"
import { Markdown } from "@/components/suite/markdown"
import { attachSectionAI } from "@/lib/suite/store"

export default function AIAdvisor() {
  const { gameState } = useGame()
  const [advice, setAdvice] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [showAdvice, setShowAdvice] = useState(false)
  const [isAIGenerated, setIsAIGenerated] = useState(false)
  const [error, setError] = useState<string>("")

  // Generate fallback advice based on game state analysis
  const generateFallbackAdvice = () => {
    const metrics = gameState.metrics
    const selectedForces = gameState.selectedForces
    const decision = gameState.selectedDecision?.title || "No decision made"

    let fallbackAdvice = `STRATEGIC ANALYSIS - Round ${gameState.round}\n\n`

    // Analyze metric balance
    fallbackAdvice += `1. METRIC BALANCE ANALYSIS:\n`
    const avgMetric =
      (metrics.profitability + metrics.innovation + metrics.adaptability + metrics.stakeholderSatisfaction) / 4

    if (metrics.profitability < 40) {
      fallbackAdvice += `   • Profitability is critically low (${metrics.profitability}/100). Focus on cost optimization and revenue generation.\n`
    } else if (metrics.profitability < 60) {
      fallbackAdvice += `   • Profitability needs improvement (${metrics.profitability}/100). Consider strategic investments with clear ROI.\n`
    } else {
      fallbackAdvice += `   • Profitability is strong (${metrics.profitability}/100). Maintain current strategy while exploring growth.\n`
    }

    if (metrics.innovation < 40) {
      fallbackAdvice += `   • Innovation is lagging (${metrics.innovation}/100). Allocate resources to R&D and new features.\n`
    }

    if (metrics.adaptability < 40) {
      fallbackAdvice += `   • Adaptability is weak (${metrics.adaptability}/100). Build flexibility into your supply chain strategy.\n`
    }

    if (metrics.stakeholderSatisfaction < 40) {
      fallbackAdvice += `   • Stakeholder satisfaction is critical (${metrics.stakeholderSatisfaction}/100). Prioritize communication and transparency.\n`
    }

    fallbackAdvice += `\n2. STRATEGIC RECOMMENDATIONS:\n`

    // Generate recommendations based on forces
    if (selectedForces.length > 0) {
      fallbackAdvice += `   • You identified ${selectedForces.length} key environmental forces: ${selectedForces.map((f) => f.name).join(", ")}\n`

      const complexForces = selectedForces.filter((f) => f.complexity === "Complex")
      if (complexForces.length > 0) {
        fallbackAdvice += `   • ${complexForces.length} forces are marked as Complex - prepare contingency plans for rapid changes\n`
      }
    }

    // Profit maximization strategies
    fallbackAdvice += `\n3. PROFIT MAXIMIZATION STRATEGIES:\n`
    if (metrics.profitability < 70) {
      fallbackAdvice += `   • HIGH PRIORITY: Implement cost reduction initiatives in supplier management\n`
      fallbackAdvice += `   • HIGH PRIORITY: Increase software feature adoption to boost revenue\n`
    }
    if (metrics.innovation < 60) {
      fallbackAdvice += `   • MEDIUM PRIORITY: Invest in AI-powered features to differentiate from competitors\n`
    }
    if (metrics.adaptability < 60) {
      fallbackAdvice += `   • MEDIUM PRIORITY: Build flexible supplier partnerships to adapt to market changes\n`
    }

    fallbackAdvice += `\n4. NEXT ROUND FOCUS:\n`
    fallbackAdvice += `   • Difficulty Level: ${gameState.difficultyLevel.toFixed(1)}/10\n`
    fallbackAdvice += `   • Last Decision: ${decision}\n`
    if (gameState.shockEvent) {
      fallbackAdvice += `   • Recent Shock: ${gameState.shockEvent.title} - Prepare for similar disruptions\n`
    }
    fallbackAdvice += `   • Target: Increase lowest metric by 15-20 points while maintaining profitability\n`

    return fallbackAdvice
  }

  const generateAdvice = async () => {
    setLoading(true)
    setError("")
    try {
      const metrics = gameState.metrics
      const selectedForces = gameState.selectedForces
        .map((f) => `${f.name} (${f.complexity || "Not assessed"})`)
        .join(", ")
      const decision = gameState.selectedDecision?.title || "No decision made"

      const prompt = `You are a strategic business advisor for SoftNexus, an AI-powered supplier management software company. 
      
Analyze the following game state and provide specific, actionable recommendations to maximize profit while maintaining a healthy balance across all metrics:

Current Metrics:
- Profitability: ${metrics.profitability}/100
- Innovation: ${metrics.innovation}/100
- Adaptability: ${metrics.adaptability}/100
- Stakeholder Satisfaction: ${metrics.stakeholderSatisfaction}/100

Environmental Forces Identified: ${selectedForces}
Last Decision Made: ${decision}
Round: ${gameState.round}
Difficulty Level: ${gameState.difficultyLevel.toFixed(1)}

${gameState.shockEvent ? `Recent Shock Event: ${gameState.shockEvent.title} - ${gameState.shockEvent.description}` : ""}

Please provide:
1. Analysis of current metric balance and weaknesses
2. 3-4 specific strategic recommendations to maximize profit
3. How to leverage the identified environmental forces
4. Risk mitigation strategies for the next round
5. A priority ranking of actions (High/Medium/Low impact on profit)

Keep the advice concise, actionable, and focused on maximizing profitability while maintaining stakeholder satisfaction above 40.`

      const a = await askAI({ task: "strategic-thinking", prompt })
      if (a.source === "offline") throw new Error("offline")
      setAdvice(a.text)
      attachSectionAI("strategic-thinking", `round-${gameState.round}`, `Round ${gameState.round}: scan, decide, absorb`, a.text, a.source)
      setIsAIGenerated(true)
      setShowAdvice(true)
    } catch (error: any) {
      const errorMessage = error?.message || JSON.stringify(error)
      const isGatewayError =
        errorMessage.includes("credit card") ||
        errorMessage.includes("customer_verification") ||
        errorMessage.includes("403") ||
        errorMessage.includes("AI Gateway")

      if (errorMessage.includes("offline")) {
        setError("")
      } else if (isGatewayError) {
        setError("AI provider unavailable")
      } else {
        setError("Unable to generate AI advice")
      }

      setAdvice(generateFallbackAdvice())
      setIsAIGenerated(false)
      setShowAdvice(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-gradient-to-br from-card to-muted/30 border-primary/30 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <Sparkles className="text-primary" size={24} />
          <h3 className="font-bold text-foreground text-lg">AI Strategic Advisor</h3>
        </div>
        <Button
          onClick={generateAdvice}
          disabled={loading}
          className="bg-primary hover:bg-primary/90 text-white flex items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles size={18} />
              Get Strategic Advice
            </>
          )}
        </Button>
      </div>

      {showAdvice && advice && (
        <div className="mt-4 space-y-3">
          {error && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex gap-2">
              <AlertCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={18} />
              <div className="text-sm text-amber-800">
                <p className="font-semibold mb-1">{error}</p>
                <p className="text-amber-900/80">Showing the built-in analysis instead. Your facilitator can add a free Gemini key in Vercel to enable AI advice.</p>
              </div>
            </div>
          )}

          <div className="bg-muted/50 rounded-lg p-4 border border-primary/20">
            <div className="flex items-center gap-2 mb-2">
              {isAIGenerated ? (
                <CheckCircle2 className="text-primary" size={16} />
              ) : (
                <AlertCircle className="text-muted-foreground" size={16} />
              )}
              <span className="text-xs font-semibold text-muted-foreground">
                {isAIGenerated ? "AI-POWERED ANALYSIS" : "BUILT-IN ANALYSIS"}
              </span>
            </div>
            <Markdown className="text-foreground">{advice}</Markdown>
          </div>
          <Button
            onClick={() => setShowAdvice(false)}
            variant="outline"
            className="border-border text-foreground/80 hover:bg-card bg-transparent w-full"
          >
            Hide Advice
          </Button>
        </div>
      )}

      {!showAdvice && !loading && (
        <p className="text-sm text-muted-foreground">
          Click the button above to get AI-powered strategic recommendations based on your current game state and
          metrics.
        </p>
      )}
    </Card>
  )
}
