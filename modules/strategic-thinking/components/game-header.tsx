"use client"

import { useGame } from "@/modules/strategic-thinking/lib/game-context"
import { Card } from "@/components/ui/card"

export default function GameHeader() {
  const { gameState } = useGame()

  const phaseLabels = {
    scan: "Environment Scan",
    complexity: "Complexity Assessment",
    decision: "Strategic Decision",
    reflection: "Reflection & Learning",
  }

  return (
    <header className="border-b border-border bg-muted/50 backdrop-blur">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-border">
          <div>
            <h1 className="text-4xl font-bold text-foreground">MindMesh</h1>
            <p className="text-muted-foreground">Strategic Decision Simulator</p>
            <p className="text-sm text-primary font-semibold mt-2">Designed by Dr. Kamran Hameed</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">Round {gameState.round}</p>
            <p className="text-lg font-semibold text-primary">{phaseLabels[gameState.phase]}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <Card className="bg-card border-border p-3">
            <p className="text-xs text-muted-foreground">Profitability</p>
            <p className="text-xl font-bold text-emerald-600">{gameState.metrics.profitability}%</p>
          </Card>
          <Card className="bg-card border-border p-3">
            <p className="text-xs text-muted-foreground">Innovation</p>
            <p className="text-xl font-bold text-primary">{gameState.metrics.innovation}%</p>
          </Card>
          <Card className="bg-card border-border p-3">
            <p className="text-xs text-muted-foreground">Adaptability</p>
            <p className="text-xl font-bold text-violet-700">{gameState.metrics.adaptability}%</p>
          </Card>
          <Card className="bg-card border-border p-3">
            <p className="text-xs text-muted-foreground">Stakeholder Satisfaction</p>
            <p className="text-xl font-bold text-orange-600">{gameState.metrics.stakeholderSatisfaction}%</p>
          </Card>
        </div>
      </div>
    </header>
  )
}
