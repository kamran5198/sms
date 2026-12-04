"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import type { Decision, Force } from "@/modules/strategic-thinking/lib/game-context"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

interface DecisionPreviewModalProps {
  decision: Decision | null
  forces: Force[]
  currentMetrics: {
    profitability: number
    innovation: number
    adaptability: number
    stakeholderSatisfaction: number
  }
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
}

export function DecisionPreviewModal({
  decision,
  forces,
  currentMetrics,
  isOpen,
  onClose,
  onConfirm,
}: DecisionPreviewModalProps) {
  if (!decision) return null

  const relatedForces = forces.filter((f) => decision.relatedForces.includes(f.id))

  const projectedMetrics = {
    profitability: Math.max(0, Math.min(100, currentMetrics.profitability + decision.outcomes.profitability)),
    innovation: Math.max(0, Math.min(100, currentMetrics.innovation + decision.outcomes.innovation)),
    adaptability: Math.max(0, Math.min(100, currentMetrics.adaptability + decision.outcomes.adaptability)),
    stakeholderSatisfaction: Math.max(
      0,
      Math.min(100, currentMetrics.stakeholderSatisfaction + decision.outcomes.stakeholderSatisfaction),
    ),
  }

  const chartData = [
    {
      metric: "Profitability",
      current: currentMetrics.profitability,
      projected: projectedMetrics.profitability,
      change: decision.outcomes.profitability,
    },
    {
      metric: "Innovation",
      current: currentMetrics.innovation,
      projected: projectedMetrics.innovation,
      change: decision.outcomes.innovation,
    },
    {
      metric: "Adaptability",
      current: currentMetrics.adaptability,
      projected: projectedMetrics.adaptability,
      change: decision.outcomes.adaptability,
    },
    {
      metric: "Stakeholder Sat.",
      current: currentMetrics.stakeholderSatisfaction,
      projected: projectedMetrics.stakeholderSatisfaction,
      change: decision.outcomes.stakeholderSatisfaction,
    },
  ]

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-slate-900 border-slate-700">
        <DialogHeader>
          <DialogTitle className="text-white text-xl">{decision.title}</DialogTitle>
          <DialogDescription className="text-slate-300">{decision.description}</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-semibold text-cyan-400 mb-3">Environmental Forces Involved</h3>
            <div className="flex flex-wrap gap-2">
              {relatedForces.map((force) => (
                <div
                  key={force.id}
                  className="bg-cyan-900/30 border border-cyan-700 rounded-lg p-3 flex-1 min-w-[150px]"
                >
                  <p className="text-xs font-semibold text-cyan-300">{force.name}</p>
                  <p className="text-xs text-slate-400 mt-1">{force.description}</p>
                  {force.complexity && (
                    <p className="text-xs mt-2">
                      <span className={force.complexity === "Complex" ? "text-orange-400" : "text-green-400"}>
                        {force.complexity}
                      </span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-cyan-400 mb-3">Projected Impact on Dashboard</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="metric" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #475569" }}
                  labelStyle={{ color: "#e2e8f0" }}
                />
                <Legend />
                <Bar dataKey="current" fill="#6366f1" name="Current" />
                <Bar dataKey="projected" fill="#06b6d4" name="Projected" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {Object.entries(decision.outcomes).map(([key, value]) => (
              <div key={key} className="bg-slate-800/50 rounded p-3">
                <p className="text-xs text-slate-400 capitalize">{key.replace(/([A-Z])/g, " $1")}</p>
                <p
                  className={`text-lg font-bold ${value > 0 ? "text-green-400" : value < 0 ? "text-red-400" : "text-slate-400"}`}
                >
                  {value > 0 ? "+" : ""}
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded border border-slate-600 text-slate-300 hover:bg-slate-800 transition"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              className="px-4 py-2 rounded bg-cyan-600 text-white hover:bg-cyan-700 transition"
            >
              Confirm Decision
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
