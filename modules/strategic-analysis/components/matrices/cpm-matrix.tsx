"use client"

import { useState } from "react"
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

export default function CPMMatrix({ onComplete }: { onComplete: (data: CPMData) => void }) {
  const [csfs, setCSFs] = useState<CSF[]>(
    Array(8)
      .fill(null)
      .map((_, i) => ({
        id: `csf-${i}`,
        name: "",
        weight: 0,
      })),
  )

  const [companies, setCompanies] = useState<Company[]>([
    { id: "comp-0", name: getSuiteState().participant?.organisation || "Your Company", ratings: {} },
    { id: "comp-1", name: "Competitor 1", ratings: {} },
    { id: "comp-2", name: "Competitor 2", ratings: {} },
  ])

  const [errors, setErrors] = useState<string[]>([])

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
        <h2 className="text-2xl font-bold text-white mb-2">Competitive Profile Matrix (CPM)</h2>
        <p className="text-slate-400">Compare your company against competitors on critical success factors</p>
        <p className="text-xs text-slate-500 mt-2">Note: Total weight of all factors must equal 1.0</p>
      </div>

      {errors.length > 0 && (
        <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
          <p className="text-red-400 font-semibold mb-2">Validation Errors:</p>
          <ul className="list-disc list-inside space-y-1">
            {errors.map((error, i) => (
              <li key={i} className="text-red-300 text-sm">
                {error}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Company Names */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4">Companies</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {companies.map((company) => (
            <div key={company.id} className="relative">
              <label className="text-slate-300 text-sm mb-2 block">
                {company.id === "comp-0" ? "Your Company" : "Competitor Name"}
              </label>
              <div className="flex gap-2">
                <Input
                  value={company.name}
                  onChange={(e) => updateCompanyName(company.id, e.target.value)}
                  placeholder={`Enter ${company.id === "comp-0" ? "company" : "competitor"} name`}
                  className="bg-slate-700 border-slate-600 text-white flex-1"
                />
                {company.id !== "comp-0" && (
                  <button
                    onClick={() => deleteCompany(company.id)}
                    className="text-red-400 hover:text-red-300 transition-colors p-2 text-lg"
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
          className="w-full mt-4 border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent flex items-center justify-center gap-2"
        >
          ➕ Add Competitor
        </Button>
      </div>

      {/* Critical Success Factors */}
      <div>
        <h3 className="text-lg font-semibold text-white mb-4">Critical Success Factors</h3>
        <div className="space-y-3">
          {csfs.map((csf, index) => (
            <div key={csf.id} className="flex gap-4">
              <div className="flex-1">
                <Input
                  value={csf.name}
                  onChange={(e) => updateCSF(csf.id, "name", e.target.value)}
                  placeholder={`CSF ${index + 1}`}
                  className="bg-slate-700 border-slate-600 text-white"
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
                  className="bg-slate-700 border-slate-600 text-white"
                />
              </div>
              <button
                onClick={() => deleteCSF(csf.id)}
                className="text-red-400 hover:text-red-300 transition-colors p-2 text-lg"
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
          className="w-full mt-4 border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent flex items-center justify-center gap-2"
        >
          ➕ Add CSF
        </Button>
      </div>

      {/* Ratings Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-600">
              <th className="text-left py-3 px-4 text-slate-300 font-semibold">CSF</th>
              <th className="text-center py-3 px-4 text-slate-300 font-semibold">Weight</th>
              {companies.map((company) => (
                <th key={company.id} className="text-center py-3 px-4 text-slate-300 font-semibold">
                  <div className="text-xs">{company.name || "Company"}</div>
                  <div className="text-xs text-slate-400">Rate/Score</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {csfs.map((csf) => (
              <tr key={csf.id} className="border-b border-slate-700">
                <td className="py-3 px-4 text-slate-300">{csf.name || "-"}</td>
                <td className="py-3 px-4 text-center text-slate-300">{csf.weight.toFixed(2)}</td>
                {companies.map((company) => {
                  const rating = company.ratings[csf.id] || 1
                  const score = (csf.weight * rating).toFixed(3)
                  return (
                    <td key={company.id} className="py-3 px-4 text-center">
                      <div className="flex gap-2 justify-center">
                        <select
                          value={rating}
                          onChange={(e) => updateRating(company.id, csf.id, Number.parseInt(e.target.value))}
                          className="bg-slate-700 border border-slate-600 text-white text-xs rounded px-2 py-1 w-12"
                        >
                          <option value="1">1</option>
                          <option value="2">2</option>
                          <option value="3">3</option>
                          <option value="4">4</option>
                        </select>
                        <span className="text-blue-400 font-semibold">{score}</span>
                      </div>
                    </td>
                  )
                })}
              </tr>
            ))}
            <tr className="bg-slate-700/50 font-bold">
              <td className="py-3 px-4 text-white">TOTAL</td>
              <td className={`py-3 px-4 text-center ${isWeightValid ? "text-green-400" : "text-red-400"}`}>
                {totalWeight.toFixed(3)}
              </td>
              {companies.map((company) => (
                <td key={company.id} className="py-3 px-4 text-center">
                  <span className="text-green-400 font-bold">{calculateWeightedScore(company.id).toFixed(3)}</span>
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
            ? "bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
            : "bg-slate-600 text-slate-400 cursor-not-allowed"
        }`}
      >
        View Analysis & Recommendations
      </Button>
    </div>
  )
}
