import { ModuleShell } from "@/components/suite/module-shell"
import Home from "@/modules/strategic-thinking/app/page"

export const metadata = { title: "Strategic Thinking Simulator" }

export default function Page() {
  return (
    <ModuleShell id="strategic-thinking">
      <Home />
    </ModuleShell>
  )
}
