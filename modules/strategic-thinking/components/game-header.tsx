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
    <header className="border-b border-slate-700 bg-slate-900/50 backdrop-blur">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-700">
          <div>
            <h1 className="text-4xl font-bold text-white">MindMesh</h1>
            <p className="text-slate-400">Strategic Decision Simulator</p>
            <p className="text-sm text-cyan-400 font-semibold mt-2">Designed by Dr. Kamran Hameed</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-slate-400">Round {gameState.round}</p>
            <p className="text-lg font-semibold text-cyan-400">{phaseLabels[gameState.phase]}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <Card className="bg-slate-800/50 border-slate-700 p-3">
            <p className="text-xs text-slate-400">Profitability</p>
            <p className="text-xl font-bold text-green-400">{gameState.metrics.profitability}%</p>
          </Card>
          <Card className="bg-slate-800/50 border-slate-700 p-3">
            <p className="text-xs text-slate-400">Innovation</p>
            <p className="text-xl font-bold text-blue-400">{gameState.metrics.innovation}%</p>
          </Card>
          <Card className="bg-slate-800/50 border-slate-700 p-3">
            <p className="text-xs text-slate-400">Adaptability</p>
            <p className="text-xl font-bold text-purple-400">{gameState.metrics.adaptability}%</p>
          </Card>
          <Card className="bg-slate-800/50 border-slate-700 p-3">
            <p className="text-xs text-slate-400">Stakeholder Satisfaction</p>
            <p className="text-xl font-bold text-orange-400">{gameState.metrics.stakeholderSatisfaction}%</p>
          </Card>
        </div>
      </div>
    </header>
  )
}
