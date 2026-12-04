import { ModuleShell } from "@/components/suite/module-shell"
import { GameProvider } from "@/modules/value-chain/contexts/GameContext"
import Index from "@/modules/value-chain/pages/Index"

export const metadata = { title: "Value Chain Simulator" }

export default function Page() {
  return (
    <ModuleShell id="value-chain">
      <GameProvider>
        <Index />
      </GameProvider>
    </ModuleShell>
  )
}
