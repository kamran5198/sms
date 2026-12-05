"use client"

import { useGame } from "@/modules/strategic-thinking/lib/game-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import ForceCard from "../force-card"
import { useState } from "react"

export default function EnvironmentScanPhase() {
  const { gameState, selectForce, selectSubFactor, nextPhase } = useGame()
  const [expandedForce, setExpandedForce] = useState<string | null>(null)

  const canProceed = gameState.selectedForces.length > 0

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Environment Scan Phase</h2>
        <p className="text-foreground/80">
          Identify which environmental forces are most relevant to SoftNexus's AI supplier management strategy.
        </p>
        <p className="text-sm text-muted-foreground mt-2">
          Strategic Awareness Score: {gameState.strategicAwarenessScore} points
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {gameState.forces.map((force) => (
          <div key={force.id}>
            <ForceCard force={force} onSelect={() => selectForce(force.id)} />
            {force.selected && (
              <Card className="mt-2 bg-card border-border p-3">
                <button
                  onClick={() => setExpandedForce(expandedForce === force.id ? null : force.id)}
                  className="w-full text-left text-sm font-semibold text-primary hover:text-primary mb-2"
                >
                  {expandedForce === force.id ? "▼" : "▶"} Underlying Factors
                </button>
                {expandedForce === force.id && (
                  <div className="space-y-2">
                    {force.subFactors.map((subFactor) => (
                      <label key={subFactor.id} className="flex items-start gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={subFactor.selected}
                          onChange={() => selectSubFactor(force.id, subFactor.id)}
                          className="mt-1 w-4 h-4 rounded border-border bg-muted text-primary"
                        />
                        <div className="flex-1">
                          <div className="text-xs font-medium text-foreground">{subFactor.name}</div>
                          <div className="text-xs text-muted-foreground">{subFactor.description}</div>
                        </div>
                      </label>
                    ))}
                  </div>
                )}
              </Card>
            )}
          </div>
        ))}
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2 mt-8">
        <div className="text-muted-foreground">Selected: {gameState.selectedForces.length} / 5 forces</div>
        <Button onClick={nextPhase} disabled={!canProceed} className="bg-primary hover:bg-primary/90 text-white">
          Proceed to Complexity Assessment
        </Button>
      </div>
    </div>
  )
}
