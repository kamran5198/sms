import { ModuleShell } from "@/components/suite/module-shell"
import SAPage from "@/modules/strategic-analysis/components/sa-page"

export const metadata = { title: "Competitive Profile Matrix · Strategic Position Analyzer" }

export default function Page() {
  return (
    <ModuleShell id="strategic-analysis">
      <SAPage view="cpm" />
    </ModuleShell>
  )
}
