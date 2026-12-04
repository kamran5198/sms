import Link from "next/link"
import { ModuleShell } from "@/components/suite/module-shell"

export const metadata = { title: "Competitive Advantage Lab" }

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ModuleShell id="competitive-advantage">
      {children}
      <Link
        href="/sim/competitive-advantage/help"
        className="no-print fixed bottom-5 right-5 z-40 grid h-12 w-12 place-items-center rounded-full bg-primary text-lg font-bold text-primary-foreground shadow-elevated transition hover:scale-110"
        title="Help and framework guide"
        aria-label="Open help and framework guide"
      >
        ?
      </Link>
    </ModuleShell>
  )
}
