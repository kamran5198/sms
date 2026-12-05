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
    if (weight === 0) return "bg-muted"
    if (weight < 0.1) return "bg-orange-50"
    if (weight < 0.15) return "bg-yellow-50"
    return "bg-green-50"
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 text-foreground/80 font-semibold">Factor</th>
              <th className="text-center py-3 px-4 text-foreground/80 font-semibold">Weight</th>
              <th className="text-center py-3 px-4 text-foreground/80 font-semibold">Rating (1-4)</th>
              <th className="text-center py-3 px-4 text-foreground/80 font-semibold">Score</th>
              <th className="text-left py-3 px-4 text-foreground/80 font-semibold">Comments</th>
              <th className="text-center py-3 px-4 text-foreground/80 font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {factors.map((factor) => (
              <tr key={factor.id} className="border-b border-border hover:bg-muted/40 transition-colors">
                <td className="py-3 px-4">
                  <Input
                    value={factor.name}
                    onChange={(e) => onUpdate(factor.id, "name", e.target.value)}
                    placeholder="Enter factor name"
                    className="bg-muted border-border text-foreground text-sm"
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
                      className="bg-transparent border-0 text-foreground text-sm text-center w-20 mx-auto"
                    />
                  </div>
                </td>
                <td className="py-3 px-4 text-center">
                  <select
                    value={factor.rating}
                    onChange={(e) => onUpdate(factor.id, "rating", Number.parseInt(e.target.value))}
                    className="bg-muted border border-border text-foreground text-sm rounded px-2 py-1 w-16 mx-auto"
                  >
                    <option value="1">1</option>
                    <option value="2">2</option>
                    <option value="3">3</option>
                    <option value="4">4</option>
                  </select>
                </td>
                <td className="py-3 px-4 text-center">
                  <span className="text-primary font-semibold bg-blue-50 px-2 py-1 rounded">
                    {calculateScore(factor.weight, factor.rating)}
                  </span>
                </td>
                <td className="py-3 px-4">
                  <Input placeholder="Add comments" className="bg-muted border-border text-foreground text-sm" />
                </td>
                <td className="py-3 px-4 text-center">
                  <button
                    onClick={() => onDeleteFactor(factor.id)}
                    className="text-red-600 hover:text-red-700 transition-colors p-1 text-lg"
                    title="Delete factor"
                  >
                    🗑
                  </button>
                </td>
              </tr>
            ))}
            <tr className="bg-muted/60 font-bold">
              <td className="py-3 px-4 text-foreground">TOTAL</td>
              <td className="py-3 px-4 text-center text-foreground">{totalWeight.toFixed(3)}</td>
              <td className="py-3 px-4"></td>
              <td className="py-3 px-4 text-center text-emerald-600">{totalScore.toFixed(3)}</td>
              <td className="py-3 px-4"></td>
              <td className="py-3 px-4"></td>
            </tr>
          </tbody>
        </table>
      </div>

      <Button
        onClick={onAddFactor}
        variant="outline"
        className="w-full border-border text-foreground/80 hover:bg-muted bg-transparent flex items-center justify-center gap-2"
      >
        ➕ Add Factor
      </Button>
    </div>
  )
}
