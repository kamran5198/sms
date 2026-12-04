import { ModuleShell } from "@/components/suite/module-shell"
import Home from "@/modules/strategic-analysis/app/page"

export const metadata = { title: "Strategic Position Analyzer" }

export default function Page() {
  return (
    <ModuleShell id="strategic-analysis">
      <Home />
    </ModuleShell>
  )
}
