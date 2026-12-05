import { Brain, Compass, Crosshair, Factory, Gem, Grid3x3, Radar, Target, type LucideProps } from "lucide-react"

const ICONS = { Brain, Compass, Crosshair, Factory, Gem, Grid3x3, Radar, Target }

export function ModuleIcon({ name, ...p }: { name: string } & LucideProps) {
  const I = ICONS[name as keyof typeof ICONS] ?? Compass
  return <I {...p} />
}
