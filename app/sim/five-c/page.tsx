import { ModuleShell } from "@/components/suite/module-shell"
import FiveC from "@/modules/five-c/FiveC"

export const metadata = { title: "5C Situation Analysis" }

export default function Page() {
  return (
    <ModuleShell id="five-c">
      <FiveC />
    </ModuleShell>
  )
}
