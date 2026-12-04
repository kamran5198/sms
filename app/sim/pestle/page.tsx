import { ModuleShell } from "@/components/suite/module-shell"
import Index from "@/modules/pestle/pages/Index"

export const metadata = { title: "PESTLE Radar" }

export default function Page() {
  return (
    <ModuleShell id="pestle">
      <Index />
    </ModuleShell>
  )
}
