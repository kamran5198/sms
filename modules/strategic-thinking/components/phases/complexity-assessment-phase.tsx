"use client"

import { useGame } from "@/modules/strategic-thinking/lib/game-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export default function ComplexityAssessmentPhase() {
  const { gameState, setForceComplexity, nextPhase } = useGame()

  const allComplexitySet = gameState.selectedForces.every((f) => f.complexity)

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Complexity Assessment Phase</h2>
        <p className="text-foreground/80">
          For each force, assess whether it's Stable (predictable) or Complex (uncertain, adaptive).
        </p>
      </div>

      <div className="space-y-4">
        {gameState.selectedForces.map((force) => (
          <Card key={force.id} className="bg-card border-border p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-foreground mb-1">{force.name}</h3>
                <p className="text-sm text-muted-foreground">{force.description}</p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={() => {
                    console.log("[v0] Setting complexity for", force.id, "to Stable")
                    setForceComplexity(force.id, "Stable")
                  }}
                  className={
                    force.complexity === "Stable"
                      ? "bg-green-600 hover:bg-green-700 text-white"
                      : "bg-muted hover:bg-muted text-foreground/80"
                  }
                >
                  Stable
                </Button>
                <Button
                  onClick={() => {
                    console.log("[v0] Setting complexity for", force.id, "to Complex")
                    setForceComplexity(force.id, "Complex")
                  }}
                  className={
                    force.complexity === "Complex"
                      ? "bg-orange-600 hover:bg-orange-700 text-white"
                      : "bg-muted hover:bg-muted text-foreground/80"
                  }
                >
                  Complex
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap justify-between items-center gap-2 mt-8">
        <div className="text-muted-foreground">Complexity Score: {gameState.complexityScore} points</div>
        <Button onClick={nextPhase} disabled={!allComplexitySet} className="bg-primary hover:bg-primary/90 text-white">
          Proceed to Strategic Decision
        </Button>
      </div>
    </div>
  )
}
