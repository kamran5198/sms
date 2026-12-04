"use client"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

interface Factor {
  id: string
  name: string
  weight: number
  rating: number
}

interface MatrixTableProps {
  factors: Factor[]
  onUpdate: (id: string, field: string, value: any) => void
  onAddFactor: () => void
  onDeleteFactor: (id: string) => void
  calculateScore: (weight: number, rating: number) => string
}

export default function MatrixTable({
  factors,
  onUpdate,
  onAddFactor,
  onDeleteFactor,
  calculateScore,
}: MatrixTableProps) {
  const totalWeight = factors.reduce((sum, f) => sum + (f.weight || 0), 0)
  const totalScore = factors.reduce((sum, f) => sum + (f.weight * f.rating || 0), 0)

  const getWeightColor = (weight: number) => {
    if (weight === 0) return "bg-slate-700"
    if (weight < 0.1) return "bg-orange-900/30"
    if (weight < 0.15) return "bg-yellow-900/30"
    return "bg-green-900/30"
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-600">
              <th className="text-left py-3 px-4 text-slate-300 font-semibold">Factor</th>
              <th className="text-center py-3 px-4 text-slate-300 font-semibold">Weight</th>
              <th className="text-center py-3 px-4 text-slate-300 font-semibold">Rating (1-4)</th>
              <th className="text-center py-3 px-4 text-slate-300 font-semibold">Score</th>
              <th className="text-left py-3 px-4 text-slate-300 font-semibold">Comments</th>
              <th className="text-center py-3 px-4 text-slate-300 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {factors.map((factor) => (
              <tr key={factor.id} className="border-b border-slate-700 hover:bg-slate-700/30 transition-colors">
                <td className="py-3 px-4">
                  <Input
                    value={factor.name}
                    onChange={(e) => onUpdate(factor.id, "name", e.target.value)}
                    placeholder="Enter factor name"
                    className="bg-slate-700 border-slate-600 text-white text-sm"
                  />
                </td>
                <td className="py-3 px-4 text-center">
                  <div className={`rounded px-2 py-1 ${getWeightColor(factor.weight)}`}>
                    <Input
                      type="number"
                      min="0"
                      max="1"
                      step="0.01"
                      value={factor.weight}
                      onChange={(e) => onUpdate(factor.id, "weight", Number.parseFloat(e.target.value) || 0)}
                      className="bg-transparent border-0 text-white text-sm text-center w-20 mx-auto"
                    />
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <select
                    value={factor.rating}
                    onChange={(e) => onUpdate(factor.id, "rating", Number.parseInt(e.target.value))}
                    className="bg-slate-700 border border-slate-600 text-white text-sm rounded px-2 py-1 w-16 mx-auto"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </td>
                <td className="py-3 px-4 text-center">
                  <span className="text-blue-400 font-semibold bg-blue-900/20 px-2 py-1 rounded">
                    {calculateScore(factor.weight, factor.rating)}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <Input placeholder="Add comments" className="bg-slate-700 border-slate-600 text-white text-sm" />
                </td>
                <td className="py-3 px-4 text-center">
                  <button
                    onClick={() => onDeleteFactor(factor.id)}
                    className="text-red-400 hover:text-red-300 transition-colors p-1 text-lg"
                    title="Delete factor"
                  >
                    🗑
                  </button>
                </td>
              </tr>
            ))}
            <tr className="bg-slate-700/50 font-bold">
              <td className="py-3 px-4 text-white">TOTAL</td>
              <td className="py-3 px-4 text-center text-white">{totalWeight.toFixed(3)}</td>
              <td className="py-3 px-4"></td>
              <td className="py-3 px-4 text-center text-green-400">{totalScore.toFixed(3)}</td>
              <td className="py-3 px-4"></td>
              <td className="py-3 px-4"></td>
            </tr>
          </tbody>
        </table>
      </div>

      <Button
        onClick={onAddFactor}
        variant="outline"
        className="w-full border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent flex items-center justify-center gap-2"
      >
        ➕ Add Factor
      </Button>
    </div>
  )
}
