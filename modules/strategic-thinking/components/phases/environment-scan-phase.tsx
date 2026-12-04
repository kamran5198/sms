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
        <h2 className="text-2xl font-bold text-white mb-2">Environment Scan Phase</h2>
        <p className="text-slate-300">
          Identify which environmental forces are most relevant to SoftNexus's AI supplier management strategy.
        </p>
        <p className="text-sm text-slate-400 mt-2">
          Strategic Awareness Score: {gameState.strategicAwarenessScore} points
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {gameState.forces.map((force) => (
          <div key={force.id}>
            <ForceCard force={force} onSelect={() => selectForce(force.id)} />
            {force.selected && (
              <Card className="mt-2 bg-slate-800/50 border-slate-700 p-3">
                <button
                  onClick={() => setExpandedForce(expandedForce === force.id ? null : force.id)}
                  className="w-full text-left text-sm font-semibold text-cyan-400 hover:text-cyan-300 mb-2"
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
                          className="mt-1 w-4 h-4 rounded border-slate-600 bg-slate-700 text-cyan-600"
                        />
                        <div className="flex-1">
                          <div className="text-xs font-medium text-white">{subFactor.name}</div>
                          <div className="text-xs text-slate-400">{subFactor.description}</div>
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

      <div className="flex justify-between items-center mt-8">
        <div className="text-slate-400">Selected: {gameState.selectedForces.length} / 5 forces</div>
        <Button onClick={nextPhase} disabled={!canProceed} className="bg-cyan-600 hover:bg-cyan-700 text-white">
          Proceed to Complexity Assessment
        </Button>
      </div>
    </div>
  )
}
