import { ModuleShell } from "@/components/suite/module-shell"
import Layout from "@/modules/matrix-lab/components/Layout"

export const metadata = { title: "Strategy Matrix Lab" }

export default function MatrixLayout({ children }: { children: React.ReactNode }) {
  return (
    <ModuleShell id="matrix-lab">
      <Layout>{children}</Layout>
    </ModuleShell>
  )
}
