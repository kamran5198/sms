import { ModuleShell } from "@/components/suite/module-shell"
import Index from "@/modules/vision-compass/pages/Index"

export const metadata = { title: "Vision & Mission Compass" }

export default function Page() {
  return (
    <ModuleShell id="vision-compass">
      <Index />
    </ModuleShell>
  )
}
