import { ModuleShell } from "@/components/suite/module-shell"
import SAPage from "@/modules/strategic-analysis/components/sa-page"

export const metadata = { title: "Strategic Analysis Results · Strategic Position Analyzer" }

export default function Page() {
  return (
    <ModuleShell id="strategic-analysis">
      <SAPage view="results" />
    </ModuleShell>
  )
}
