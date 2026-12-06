"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import MatrixTable from "../matrix-table"

interface Factor {
  id: string
  name: string
  weight: number
  rating: number
}

interface IFEData {
  strengths: Factor[]
  weaknesses: Factor[]
}


const caseSeed = (): any => {
  try {
    return JSON.parse(localStorage.getItem("stratsim:state:strategic-analysis:case-seed") || "null")
  } catch {
    return null
  }
}

export default function IFEMatrix({ onComplete, initial, onChange, nextLabel }: { onComplete: (data: IFEData) => void; initial?: IFEData; onChange?: (data: IFEData) => void; nextLabel?: string }) {
  const [strengths, setStrengths] = useState<Factor[]>(() => initial?.strengths ?? caseSeed()?.ife?.strengths ?? [
    { id: "str-0", name: "Strong brand reputation", weight: 0.15, rating: 4 },
    { id: "str-1", name: "Skilled workforce", weight: 0.12, rating: 3 },
    { id: "str-2", name: "Advanced technology", weight: 0.1, rating: 3 },
    { id: "str-3", name: "Financial stability", weight: 0.08, rating: 3 },
    { id: "str-4", name: "", weight: 0, rating: 1 },
  ])

  const [weaknesses, setWeaknesses] = useState<Factor[]>(() => initial?.weaknesses ?? caseSeed()?.ife?.weaknesses ?? [
    { id: "weak-0", name: "Limited market reach", weight: 0.18, rating: 2 },
    { id: "weak-1", name: "High operational costs", weight: 0.15, rating: 2 },
    { id: "weak-2", name: "Outdated infrastructure", weight: 0.12, rating: 1 },
    { id: "weak-3", name: "Limited R&D budget", weight: 0.1, rating: 2 },
    { id: "weak-4", name: "", weight: 0, rating: 1 },
  ])

  const [errors, setErrors] = useState<string[]>([])

  useEffect(() => {
    onChange?.({ strengths, weaknesses })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [strengths, weaknesses])

  const updateFactor = (type: "strengths" | "weaknesses", id: string, field: string, value: any) => {
    const setter = type === "strengths" ? setStrengths : setWeaknesses
    const data = type === "strengths" ? strengths : weaknesses

    setter(data.map((factor) => (factor.id === id ? { ...factor, [field]: value } : factor)))
  }

  const addFactor = (type: "strengths" | "weaknesses") => {
    const setter = type === "strengths" ? setStrengths : setWeaknesses
    const data = type === "strengths" ? strengths : weaknesses
    const newId = `${type === "strengths" ? "str" : "weak"}-${Date.now()}`
    setter([...data, { id: newId, name: "", weight: 0, rating: 1 }])
  }

  const deleteFactor = (type: "strengths" | "weaknesses", id: string) => {
    const setter = type === "strengths" ? setStrengths : setWeaknesses
    const data = type === "strengths" ? strengths : weaknesses
    setter(data.filter((factor) => factor.id !== id))
  }

  const calculateTotalWeight = (factors: Factor[]) => {
    return factors.reduce((sum, f) => sum + (f.weight || 0), 0)
  }

  const calculateScore = (weight: number, rating: number) => {
    return (weight * rating).toFixed(3)
  }

  const validateAndSubmit = () => {
    const newErrors: string[] = []

    const strWeight = calculateTotalWeight(strengths)
    const weakWeight = calculateTotalWeight(weaknesses)
    const totalWeight = strWeight + weakWeight

    // Check if total weight equals 1.0 (with small tolerance for floating point)
    if (Math.abs(totalWeight - 1.0) > 0.001) {
      newErrors.push(`Total weight must equal 1.0 (currently ${totalWeight.toFixed(3)})`)
    }

    // Check that all factors with weights have names
    const allFactors = [...strengths, ...weaknesses]
    const filledFactors = allFactors.filter((f) => f.weight > 0)
    const emptyFilledFactors = filledFactors.filter((f) => !f.name.trim())
    if (emptyFilledFactors.length > 0) {
      newErrors.push("All factors with weights must have names")
    }

    // Check that at least some factors are filled
    if (filledFactors.length === 0) {
      newErrors.push("Please add at least one strength and one weakness with weights")
    }

    if (newErrors.length > 0) {
      setErrors(newErrors)
      return
    }

    // Clear errors and proceed
    setErrors([])
    onComplete({ strengths, weaknesses })
  }

  const strWeight = calculateTotalWeight(strengths)
  const weakWeight = calculateTotalWeight(weaknesses)
  const totalWeight = strWeight + weakWeight
  const isWeightValid = Math.abs(totalWeight - 1.0) < 0.001

  const strScore = strengths.reduce((sum, f) => sum + (f.weight * f.rating || 0), 0)
  const weakScore = weaknesses.reduce((sum, f) => sum + (f.weight * f.rating || 0), 0)
  const totalScore = strScore + weakScore

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Internal Factor Evaluation Matrix (IFE)</h2>
        <p className="text-muted-foreground">Identify and evaluate internal strengths and weaknesses</p>
        <p className="text-xs text-muted-foreground mt-2">Note: Total weight of all factors must equal 1.0</p>
      </div>

      {errors.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600 font-semibold mb-2">Validation Errors:</p>
          <ul className="list-disc list-inside space-y-1">
            {errors.map((error, i) => (
              <li key={i} className="text-red-700 text-sm">
                {error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Strengths Section */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Strengths</h3>
        <MatrixTable
          factors={strengths}
          onUpdate={(id, field, value) => updateFactor("strengths", id, field, value)}
          onAddFactor={() => addFactor("strengths")}
          onDeleteFactor={(id) => deleteFactor("strengths", id)}
          calculateScore={calculateScore}
        />
      </div>

      {/* Weaknesses Section */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Weaknesses</h3>
        <MatrixTable
          factors={weaknesses}
          onUpdate={(id, field, value) => updateFactor("weaknesses", id, field, value)}
          onAddFactor={() => addFactor("weaknesses")}
          onDeleteFactor={(id) => deleteFactor("weaknesses", id)}
          calculateScore={calculateScore}
        />
      </div>

      {/* Summary */}
      <Card
        className={`p-4 border-2 ${isWeightValid ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-muted-foreground text-sm">Strengths Weight</p>
            <p className="text-xl font-bold text-emerald-600">{strWeight.toFixed(3)}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Strengths Score</p>
            <p className="text-xl font-bold text-emerald-700">{strScore.toFixed(3)}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Weaknesses Weight</p>
            <p className="text-xl font-bold text-red-600">{weakWeight.toFixed(3)}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Weaknesses Score</p>
            <p className="text-xl font-bold text-red-700">{weakScore.toFixed(3)}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-muted-foreground text-sm">Total Weight</p>
            <p className={`text-xl font-bold ${isWeightValid ? "text-emerald-600" : "text-red-600"}`}>
              {totalWeight.toFixed(3)}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-muted-foreground text-sm">Total IFE Score</p>
            <p className="text-xl font-bold text-emerald-600">{totalScore.toFixed(3)}</p>
          </div>
        </div>
      </Card>

      <div className="bg-blue-50 border border-primary rounded-lg p-4 mb-4">
        <p className="text-primary text-sm font-semibold mb-2">How to fill this matrix:</p>
        <ul className="text-primary text-xs space-y-1 list-disc list-inside">
          <li>Add 5-10 strengths and 5-10 weaknesses</li>
          <li>Assign weights to each factor (0.00 to 1.00)</li>
          <li>Total weight of ALL factors must equal exactly 1.0</li>
          <li>Rate each factor (1-4 scale)</li>
          <li>Score = Weight × Rating</li>
        </ul>
      </div>

      <Button
        onClick={() => {
          validateAndSubmit()
        }}
        disabled={!isWeightValid}
        className={`w-full font-semibold py-2 rounded-lg transition-all ${
          isWeightValid
            ? "bg-primary hover:bg-primary/90 text-white cursor-pointer"
            : "bg-muted text-muted-foreground cursor-not-allowed"
        }`}
      >
        {isWeightValid ? (nextLabel ?? "Save and continue ✓") : "Fill all weights to continue (Total must = 1.0)"}
      </Button>
    </div>
  )
}
