"use client"

import { useEffect, useState } from "react"
import { getSuiteState } from "@/lib/suite/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

interface CSF {
  id: string
  name: string
  weight: number
}

interface Company {
  id: string
  name: string
  ratings: Record<string, number>
}

interface CPMData {
  csfs: CSF[]
  companies: Company[]
}


const caseSeed = (): any => {
  try {
    return JSON.parse(localStorage.getItem("stratsim:state:strategic-analysis:case-seed") || "null")
  } catch {
    return null
  }
}

export default function CPMMatrix({ onComplete, initial, onChange, nextLabel }: { onComplete: (data: CPMData) => void; initial?: CPMData; onChange?: (data: CPMData) => void; nextLabel?: string }) {
  const [csfs, setCSFs] = useState<CSF[]>(() =>
    initial?.csfs ?? caseSeed()?.cpm?.csfs ?? Array(8)
      .fill(null)
      .map((_, i) => ({
        id: `csf-${i}`,
        name: "",
        weight: 0,
      })),
  )

  const [companies, setCompanies] = useState<Company[]>(() => initial?.companies ?? caseSeed()?.cpm?.companies ?? [
    { id: "comp-0", name: getSuiteState().participant?.organisation || "Your Company", ratings: {} },
    { id: "comp-1", name: "Competitor 1", ratings: {} },
    { id: "comp-2", name: "Competitor 2", ratings: {} },
  ])

  const [errors, setErrors] = useState<string[]>([])

  useEffect(() => {
    onChange?.({ csfs, companies })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [csfs, companies])

  const updateCSF = (id: string, field: string, value: any) => {
    setCSFs(csfs.map((csf) => (csf.id === id ? { ...csf, [field]: value } : csf)))
  }

  const addCSF = () => {
    const newId = `csf-${Date.now()}`
    setCSFs([...csfs, { id: newId, name: "", weight: 0 }])
  }

  const deleteCSF = (id: string) => {
    setCSFs(csfs.filter((csf) => csf.id !== id))
    setCompanies(
      companies.map((comp) => {
        const newRatings = { ...comp.ratings }
        delete newRatings[id]
        return { ...comp, ratings: newRatings }
      }),
    )
  }

  const updateCompanyName = (id: string, name: string) => {
    setCompanies(companies.map((comp) => (comp.id === id ? { ...comp, name } : comp)))
  }

  const addCompany = () => {
    const newId = `comp-${Date.now()}`
    setCompanies([...companies, { id: newId, name: `Competitor ${companies.length}`, ratings: {} }])
  }

  const deleteCompany = (id: string) => {
    if (companies.length > 1) {
      setCompanies(companies.filter((comp) => comp.id !== id))
    }
  }

  const updateRating = (companyId: string, csfId: string, rating: number) => {
    setCompanies(
      companies.map((comp) =>
        comp.id === companyId ? { ...comp, ratings: { ...comp.ratings, [csfId]: rating } } : comp,
      ),
    )
  }

  const calculateTotalWeight = () => {
    return csfs.reduce((sum, csf) => sum + (csf.weight || 0), 0)
  }

  const calculateWeightedScore = (companyId: string) => {
    const company = companies.find((c) => c.id === companyId)
    if (!company) return 0

    return csfs.reduce((sum, csf) => {
      const rating = company.ratings[csf.id] || 1
      return sum + csf.weight * rating
    }, 0)
  }

  const validateAndSubmit = () => {
    const newErrors: string[] = []

    const totalWeight = calculateTotalWeight()
    if (Math.abs(totalWeight - 1.0) > 0.001) {
      newErrors.push(`Total weight must equal 1.0 (currently ${totalWeight.toFixed(3)})`)
    }

    const filledCSFs = csfs.filter((csf) => csf.weight > 0)
    const emptyCSFs = filledCSFs.filter((csf) => !csf.name.trim())
    if (emptyCSFs.length > 0) {
      newErrors.push("All Critical Success Factors with weights must be named")
    }

    if (filledCSFs.length === 0) {
      newErrors.push("Please add at least one Critical Success Factor with weight")
    }

    const emptyCompanies = companies.filter((c) => !c.name.trim())
    if (emptyCompanies.length > 0) {
      newErrors.push("All company names must be filled")
    }

    if (newErrors.length > 0) {
      setErrors(newErrors)
      return
    }

    setErrors([])
    onComplete({ csfs, companies })
  }

  const totalWeight = calculateTotalWeight()
  const isWeightValid = Math.abs(totalWeight - 1.0) < 0.001

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">Competitive Profile Matrix (CPM)</h2>
        <p className="text-muted-foreground">Compare your company against competitors on critical success factors</p>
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

      {/* Company Names */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Companies</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {companies.map((company) => (
            <div key={company.id} className="relative">
              <label className="text-foreground/80 text-sm mb-2 block">
                {company.id === "comp-0" ? "Your Company" : "Competitor Name"}
              </label>
              <div className="flex gap-2">
                <Input
                  value={company.name}
                  onChange={(e) => updateCompanyName(company.id, e.target.value)}
                  placeholder={`Enter ${company.id === "comp-0" ? "company" : "competitor"} name`}
                  className="bg-muted border-border text-foreground flex-1"
                />
                {company.id !== "comp-0" && (
                  <button
                    onClick={() => deleteCompany(company.id)}
                    className="text-red-600 hover:text-red-700 transition-colors p-2 text-lg"
                    title="Delete company"
                  >
                    🗑
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        <Button
          onClick={addCompany}
          variant="outline"
          className="w-full mt-4 border-border text-foreground/80 hover:bg-muted bg-transparent flex items-center justify-center gap-2"
        >
          ➕ Add Competitor
        </Button>
      </div>

      {/* Critical Success Factors */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Critical Success Factors</h3>
        <div className="space-y-3">
          {csfs.map((csf, index) => (
            <div key={csf.id} className="flex gap-4">
              <div className="flex-1">
                <Input
                  value={csf.name}
                  onChange={(e) => updateCSF(csf.id, "name", e.target.value)}
                  placeholder={`CSF ${index + 1}`}
                  className="bg-muted border-border text-foreground"
                />
              </div>
              <div className="w-24">
                <Input
                  type="number"
                  min="0"
                  max="1"
                  step="0.01"
                  value={csf.weight}
                  onChange={(e) => updateCSF(csf.id, "weight", Number.parseFloat(e.target.value) || 0)}
                  placeholder="Weight"
                  className="bg-muted border-border text-foreground"
                />
              </div>
              <button
                onClick={() => deleteCSF(csf.id)}
                className="text-red-600 hover:text-red-700 transition-colors p-2 text-lg"
                title="Delete CSF"
              >
                🗑
              </button>
            </div>
          ))}
        </div>
        <Button
          onClick={addCSF}
          variant="outline"
          className="w-full mt-4 border-border text-foreground/80 hover:bg-muted bg-transparent flex items-center justify-center gap-2"
        >
          ➕ Add CSF
        </Button>
      </div>

      {/* Ratings Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-4 text-foreground/80 font-semibold">CSF</th>
              <th className="text-center py-3 px-4 text-foreground/80 font-semibold">Weight</th>
              {companies.map((company) => (
                <th key={company.id} className="text-center py-3 px-4 text-foreground/80 font-semibold">
                  <div className="text-xs">{company.name || "Company"}</div>
                  <div className="text-xs text-muted-foreground">Rate/Score</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {csfs.map((csf) => (
              <tr key={csf.id} className="border-b border-border">
                <td className="py-3 px-4 text-foreground/80">{csf.name || "-"}</td>
                <td className="py-3 px-4 text-center text-foreground/80">{csf.weight.toFixed(2)}</td>
                {companies.map((company) => {
                  const rating = company.ratings[csf.id] || 1
                  const score = (csf.weight * rating).toFixed(3)
                  return (
                    <td key={company.id} className="py-3 px-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <select
                          value={rating}
                          onChange={(e) => updateRating(company.id, csf.id, Number.parseInt(e.target.value))}
                          className="bg-muted border border-border text-foreground text-xs rounded px-2 py-1 w-12"
                        >
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                          <option value="4">4</option>
                        </select>
                        <span className="text-primary font-semibold">{score}</span>
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
            <tr className="bg-muted/60 font-bold">
              <td className="py-3 px-4 text-foreground">TOTAL</td>
              <td className={`py-3 px-4 text-center ${isWeightValid ? "text-emerald-600" : "text-red-600"}`}>
                {totalWeight.toFixed(3)}
              </td>
              {companies.map((company) => (
                <td key={company.id} className="py-3 px-4 text-center">
                  <span className="text-emerald-600 font-bold">{calculateWeightedScore(company.id).toFixed(3)}</span>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      <Button
        onClick={validateAndSubmit}
        disabled={!isWeightValid}
        className={`w-full font-semibold py-2 rounded-lg transition-all ${
          isWeightValid
            ? "bg-primary hover:bg-primary/90 text-white cursor-pointer"
            : "bg-muted text-muted-foreground cursor-not-allowed"
        }`}
      >
        {nextLabel ?? "Save and view results"}
      </Button>
    </div>
  )
}
