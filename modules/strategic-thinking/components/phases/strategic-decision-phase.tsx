"use client"

import { useState } from "react"
import { useGame, type Decision } from "@/modules/strategic-thinking/lib/game-context"
import { Card } from "@/components/ui/card"
import { ALL_DECISIONS } from "@/modules/strategic-thinking/lib/decisions"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

function getContextualDecisions(selectedForceIds: string[]): Decision[] {
  return ALL_DECISIONS.filter((decision) =>
    decision.relatedForces.some((forceId) => selectedForceIds.includes(forceId)),
  ).slice(0, 6)
}

export default function StrategicDecisionPhase() {
  const { gameState, makeDecision, nextPhase } = useGame()
  const [selectedDecision, setSelectedDecision] = useState<Decision | null>(null)

  const selectedForceIds = gameState.selectedForces.map((f) => f.id)
  const contextualDecisions = getContextualDecisions(selectedForceIds)
  const decisionsToShow = contextualDecisions.length > 0 ? contextualDecisions : ALL_DECISIONS.slice(0, 6)

  const handleConfirmDecision = () => {
    if (selectedDecision) {
      makeDecision(selectedDecision)
      setTimeout(() => nextPhase(), 500)
    }
  }

  const projectedMetrics = selectedDecision
    ? [
        {
          name: "Profitability",
          current: gameState.metrics.profitability,
          projected: gameState.metrics.profitability + selectedDecision.outcomes.profitability,
        },
        {
          name: "Innovation",
          current: gameState.metrics.innovation,
          projected: gameState.metrics.innovation + selectedDecision.outcomes.innovation,
        },
        {
          name: "Adaptability",
          current: gameState.metrics.adaptability,
          projected: gameState.metrics.adaptability + selectedDecision.outcomes.adaptability,
        },
        {
          name: "Stakeholder",
          current: gameState.metrics.stakeholderSatisfaction,
          projected: gameState.metrics.stakeholderSatisfaction + selectedDecision.outcomes.stakeholderSatisfaction,
        },
      ]
    : []

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Strategic Decision Phase</h2>
        <p className="text-foreground/80">Select a strategic response based on the forces you identified.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
        {/* Left Column: Decision Cards */}
        <div className="lg:col-span-1 overflow-y-auto pr-2 space-y-3">
          {decisionsToShow.map((decision) => (
            <Card
              key={decision.id}
              onClick={() => setSelectedDecision(decision)}
              className={`p-3 cursor-pointer transition-all ${
                selectedDecision?.id === decision.id
                  ? "bg-primary/10 border-primary shadow-lg shadow-primary/20"
                  : "bg-card border-border hover:border-primary hover:shadow-md hover:shadow-primary/20"              }`}
            >
              <h3 className="font-bold text-foreground text-sm mb-1">{decision.title}</h3>
              <p className="text-xs text-foreground/80 line-clamp-2">{decision.description}</p>
              <div className="mt-2 flex gap-1 flex-wrap">
                {decision.outcomes.profitability > 0 && (
                  <span className="text-xs bg-green-50 text-emerald-700 px-2 py-0.5 rounded">
                    +{decision.outcomes.profitability} Profit
                  </span>
                )}
                {decision.outcomes.innovation > 0 && (
                  <span className="text-xs bg-blue-50 text-primary px-2 py-0.5 rounded">
                    +{decision.outcomes.innovation} Innov
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>

        {/* Right Column: Full Preview */}
        <div className="lg:col-span-2">
          {selectedDecision ? (
            <Card className="bg-card border-border p-6 h-full overflow-y-auto space-y-4">
              <div>
                <h3 className="text-xl font-bold text-foreground mb-2">{selectedDecision.title}</h3>
                <p className="text-foreground/80 mb-4">{selectedDecision.description}</p>
              </div>

              {/* Future Implications */}
              <div className="p-3 bg-amber-50 border border-amber-200 rounded">
                <p className="text-sm text-amber-800 font-semibold mb-2">Future Implications:</p>
                <p className="text-sm text-amber-800">{selectedDecision.futureImplications}</p>
              </div>

              {/* Related Forces */}
              <div>
                <p className="text-sm text-primary font-semibold mb-2">Environmental Forces:</p>
                <div className="flex flex-wrap gap-2">
                  {gameState.forces
                    .filter((f) => selectedDecision.relatedForces.includes(f.id))
                    .map((force) => (
                      <span key={force.id} className="text-xs bg-primary/5 text-primary px-3 py-1 rounded">
                        {force.name} ({force.complexity})
                      </span>
                    ))}
                </div>
              </div>

              {/* Metric Impact Chart */}
              <div>
                <p className="text-sm text-muted-foreground font-semibold mb-3">Dashboard Impact Preview:</p>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={projectedMetrics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                    <XAxis dataKey="name" stroke="var(--muted-foreground)" />
                    <YAxis stroke="var(--muted-foreground)" />
                    <Tooltip
                      contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: 12 }}
                      labelStyle={{ color: "var(--foreground)" }}
                    />
                    <Legend />
                    <Bar dataKey="current" fill="#94a3b8" name="Current" />
                    <Bar dataKey="projected" fill="var(--primary)" name="Projected" />
                  </BarChart>
                </ResponsiveContainer>
              </div>

              {/* Confirm Button */}
              <button
                onClick={handleConfirmDecision}
                className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-3 px-4 rounded transition-colors mt-4"
              >
                Confirm Decision & Move to Next Phase
              </button>
            </Card>
          ) : (
            <Card className="bg-card border-border p-6 h-full flex items-center justify-center">
              <p className="text-muted-foreground text-center">Select a decision to see full details and impact preview</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
