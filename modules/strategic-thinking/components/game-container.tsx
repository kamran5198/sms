"use client"

import { useGame } from "@/modules/strategic-thinking/lib/game-context"
import { useEffect } from "react"
import EnvironmentScanPhase from "./phases/environment-scan-phase"
import ComplexityAssessmentPhase from "./phases/complexity-assessment-phase"
import StrategicDecisionPhase from "./phases/strategic-decision-phase"
import ReflectionPhase from "./phases/reflection-phase"
import GameHeader from "./game-header"
import ShockEventModal from "./shock-event-modal"

export default function GameContainer() {
  const { gameState, triggerShockEvent } = useGame()

  useEffect(() => {
    if (gameState.phase === "decision") {
      const timer = setTimeout(() => {
        triggerShockEvent()
      }, 1000)
      return () => clearTimeout(timer)
    }
  }, [gameState.phase, triggerShockEvent])

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/40">
      <GameHeader />
      <main className="container mx-auto px-4 py-8">
        {gameState.phase === "scan" && <EnvironmentScanPhase />}
        {gameState.phase === "complexity" && <ComplexityAssessmentPhase />}
        {gameState.phase === "decision" && <StrategicDecisionPhase />}
        {gameState.phase === "reflection" && <ReflectionPhase />}
      </main>
      {gameState.shockEvent && (
        <ShockEventModal
          event={gameState.shockEvent}
          onDismiss={() => {
            // Shock event will be cleared on next phase
          }}
        />
      )}
    </div>
  )
}
