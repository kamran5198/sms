"use client"

import type { Force } from "@/modules/strategic-thinking/lib/game-context"
import { Card } from "@/components/ui/card"
import { Check } from "lucide-react"

interface ForceCardProps {
  force: Force
  onSelect: () => void
}

export default function ForceCard({ force, onSelect }: ForceCardProps) {
  const forceColors = {
    Technological: "border-primary bg-primary/10",
    Economic: "border-green-200 bg-green-500/10",
    Social: "border-purple-200 bg-purple-500/10",
    Political: "border-red-200 bg-red-50",
    Environmental: "border-emerald-200 bg-emerald-500/10",
  }

  const forceIcons = {
    Technological: "⚙️",
    Economic: "💰",
    Social: "👥",
    Political: "⚖️",
    Environmental: "🌍",
  }

  return (
    <Card
      onClick={onSelect}
      className={`cursor-pointer transition-all border-2 p-4 ${
        force.selected
          ? `${forceColors[force.name]} ring-2 ring-offset-2 ring-offset-slate-900`
          : "border-border bg-card hover:border-border"      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="text-2xl">{forceIcons[force.name]}</div>
        {force.selected && <Check className="w-5 h-5 text-emerald-600" />}
      </div>
      <h3 className="font-bold text-foreground mb-1">{force.name}</h3>
      <p className="text-sm text-foreground/80">{force.description}</p>
    </Card>
  )
}
