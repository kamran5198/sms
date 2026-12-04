"use client"
import { GameProvider } from "@/modules/strategic-thinking/lib/game-context"
import GameContainer from "@/modules/strategic-thinking/components/game-container"

export default function Home() {
  return (
    <GameProvider>
      <GameContainer />
    </GameProvider>
  )
}
