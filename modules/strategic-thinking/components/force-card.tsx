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
    Technological: "border-blue-500 bg-blue-500/10",
    Economic: "border-green-500 bg-green-500/10",
    Social: "border-purple-500 bg-purple-500/10",
    Political: "border-red-500 bg-red-500/10",
    Environmental: "border-emerald-500 bg-emerald-500/10",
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
          : "border-slate-700 bg-slate-800/50 hover:border-slate-600"
      }`}
    >
      <div className="flex items-start justify-between mb-2">
        <div className="text-2xl">{forceIcons[force.name]}</div>
        {force.selected && <Check className="w-5 h-5 text-green-400" />}
      </div>
      <h3 className="font-bold text-white mb-1">{force.name}</h3>
      <p className="text-sm text-slate-300">{force.description}</p>
    </Card>
  )
}
