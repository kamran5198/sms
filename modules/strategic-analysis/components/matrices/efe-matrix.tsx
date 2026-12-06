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

interface EFEData {
  opportunities: Factor[]
  threats: Factor[]
}


const caseSeed = (): any => {
  try {
    return JSON.parse(localStorage.getItem("stratsim:state:strategic-analysis:case-seed") || "null")
  } catch {
    return null
  }
}

export default function EFEMatrix({ onComplete, initial, onChange, nextLabel }: { onComplete: (data: EFEData) => void; initial?: EFEData; onChange?: (data: EFEData) => void; nextLabel?: string }) {
  const [opportunities, setOpportunities] = useState<Factor[]>(() => initial?.opportunities ?? caseSeed()?.efe?.opportunities ?? [
    { id: "opp-0", name: "Growing market demand", weight: 0.15, rating: 4 },
    { id: "opp-1", name: "New technology adoption", weight: 0.12, rating: 3 },
    { id: "opp-2", name: "Strategic partnerships", weight: 0.1, rating: 3 },
    { id: "opp-3", name: "Emerging markets", weight: 0.08, rating: 2 },
    { id: "opp-4", name: "", weight: 0, rating: 1 },
  ])

  const [threats, setThreats] = useState<Factor[]>(() => initial?.threats ?? caseSeed()?.efe?.threats ?? [
    { id: "threat-0", name: "Increased competition", weight: 0.2, rating: 2 },
    { id: "threat-1", name: "Regulatory changes", weight: 0.15, rating: 2 },
    { id: "threat-2", name: "Economic downturn", weight: 0.12, rating: 1 },
    { id: "threat-3", name: "Supply chain disruption", weight: 0.08, rating: 2 },
    { id: "threat-4", name: "", weight: 0, rating: 1 },
  ])

  const [errors, setErrors] = useState<string[]>([])

  useEffect(() => {
    onChange?.({ opportunities, threats })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [opportunities, threats])

  const updateFactor = (type: "opportunities" | "threats", id: string, field: string, value: any) => {
    const setter = type === "opportunities" ? setOpportunities : setThreats
    const data = type === "opportunities" ? opportunities : threats

    setter(data.map((factor) => (factor.id === id ? { ...factor, [field]: value } : factor)))
  }

  const addFactor = (type: "opportunities" | "threats") => {
    const setter = type === "opportunities" ? setOpportunities : setThreats
    const data = type === "opportunities" ? opportunities : threats
    const newId = `${type === "opportunities" ? "opp" : "threat"}-${Date.now()}`
    setter([...data, { id: newId, name: "", weight: 0, rating: 1 }])
  }

  const deleteFactor = (type: "opportunities" | "threats", id: string) => {
    const setter = type === "opportunities" ? setOpportunities : setThreats
    const data = type === "opportunities" ? opportunities : threats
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

    const oppWeight = calculateTotalWeight(opportunities)
    const threatWeight = calculateTotalWeight(threats)
    const totalWeight = oppWeight + threatWeight

    // Check if total weight equals 1.0 (with small tolerance for floating point)
    if (Math.abs(totalWeight - 1.0) > 0.001) {
      newErrors.push(`Total weight must equal 1.0 (currently ${totalWeight.toFixed(3)})`)
    }

    // Check that all factors with weights have names
    const allFactors = [...opportunities, ...threats]
    const filledFactors = allFactors.filter((f) => f.weight > 0)
    const emptyFilledFactors = filledFactors.filter((f) => !f.name.trim())
    if (emptyFilledFactors.length > 0) {
      newErrors.push("All factors with weights must have names")
    }

    // Check that at least some factors are filled
    if (filledFactors.length === 0) {
      newErrors.push("Please add at least one opportunity and one threat with weights")
    }

    if (newErrors.length > 0) {
      setErrors(newErrors)
      return
    }

    // Clear errors and proceed
    setErrors([])
    onComplete({ opportunities, threats })
  }

  const oppWeight = calculateTotalWeight(opportunities)
  const threatWeight = calculateTotalWeight(threats)
  const totalWeight = oppWeight + threatWeight
  const isWeightValid = Math.abs(totalWeight - 1.0) < 0.001

  const oppScore = opportunities.reduce((sum, f) => sum + (f.weight * f.rating || 0), 0)
  const threatScore = threats.reduce((sum, f) => sum + (f.weight * f.rating || 0), 0)
  const totalScore = oppScore + threatScore

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">External Factor Evaluation Matrix (EFE)</h2>
        <p className="text-muted-foreground">Identify and evaluate external opportunities and threats</p>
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

      {/* Opportunities Section */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Opportunities</h3>
        <MatrixTable
          factors={opportunities}
          onUpdate={(id, field, value) => updateFactor("opportunities", id, field, value)}
          onAddFactor={() => addFactor("opportunities")}
          onDeleteFactor={(id) => deleteFactor("opportunities", id)}
          calculateScore={calculateScore}
        />
      </div>

      {/* Threats Section */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Threats</h3>
        <MatrixTable
          factors={threats}
          onUpdate={(id, field, value) => updateFactor("threats", id, field, value)}
          onAddFactor={() => addFactor("threats")}
          onDeleteFactor={(id) => deleteFactor("threats", id)}
          calculateScore={calculateScore}
        />
      </div>

      {/* Summary */}
      <Card
        className={`p-4 border-2 ${isWeightValid ? "bg-green-50 border-green-200" : "bg-red-50 border-red-200"}`}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-muted-foreground text-sm">Opportunities Weight</p>
            <p className="text-xl font-bold text-primary">{oppWeight.toFixed(3)}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Opportunities Score</p>
            <p className="text-xl font-bold text-primary">{oppScore.toFixed(3)}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Threats Weight</p>
            <p className="text-xl font-bold text-orange-600">{threatWeight.toFixed(3)}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Threats Score</p>
            <p className="text-xl font-bold text-orange-700">{threatScore.toFixed(3)}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-muted-foreground text-sm">Total Weight</p>
            <p className={`text-xl font-bold ${isWeightValid ? "text-emerald-600" : "text-red-600"}`}>
              {totalWeight.toFixed(3)}
            </p>
          </div>
          <div className="md:col-span-2">
            <p className="text-muted-foreground text-sm">Total EFE Score</p>
            <p className="text-xl font-bold text-emerald-600">{totalScore.toFixed(3)}</p>
          </div>
        </div>
      </Card>

      <div className="bg-blue-50 border border-primary rounded-lg p-4 mb-4">
        <p className="text-primary text-sm font-semibold mb-2">How to fill this matrix:</p>
        <ul className="text-primary text-xs space-y-1 list-disc list-inside">
          <li>Add 5-10 opportunities and 5-10 threats</li>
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
