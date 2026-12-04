"use client"

import { useEffect, useState } from "react"
import { reportResult } from "@/lib/suite/store"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import AIRecommendations from "./ai-recommendations"

interface UserProfile {
  username: string
  companyName: string
  industry: string
}

interface Factor {
  id: string
  name: string
  weight: number
  rating: number
}

interface MatrixData {
  efe?: {
    opportunities: Factor[]
    threats: Factor[]
  }
  ife?: {
    strengths: Factor[]
    weaknesses: Factor[]
  }
  cpm?: {
    csfs: Factor[]
    companies: Array<{
      id: string
      name: string
      ratings: Record<string, number>
    }>
  }
}

export default function ResultsAnalysis({
  userProfile,
  matrixData,
}: {
  userProfile: UserProfile
  matrixData: MatrixData
}) {
  const [showRecommendations, setShowRecommendations] = useState(false)

  const calculateEFEScore = () => {
    if (!matrixData.efe) return 0
    const oppScore = matrixData.efe.opportunities.reduce((sum, f) => sum + f.weight * f.rating, 0)
    const threatScore = matrixData.efe.threats.reduce((sum, f) => sum + f.weight * f.rating, 0)
    return oppScore + threatScore
  }

  const calculateIFEScore = () => {
    if (!matrixData.ife) return 0
    const strScore = matrixData.ife.strengths.reduce((sum, f) => sum + f.weight * f.rating, 0)
    const weakScore = matrixData.ife.weaknesses.reduce((sum, f) => sum + f.weight * f.rating, 0)
    return strScore + weakScore
  }

  const calculateCPMScores = () => {
    if (!matrixData.cpm) return {}
    const scores: Record<string, number> = {}
    matrixData.cpm.companies.forEach((company) => {
      scores[company.id] = matrixData.cpm.csfs.reduce((sum, csf) => {
        const rating = company.ratings[csf.id] || 1
        return sum + csf.weight * rating
      }, 0)
    })
    return scores
  }

  const efeScore = calculateEFEScore()
  const ifeScore = calculateIFEScore()
  const cpmScores = calculateCPMScores()

  useEffect(() => {
    const pos = Math.max(0, Math.min(100, Math.round((((ifeScore + efeScore) / 2 - 1) / 3) * 100)))
    const comps = matrixData.cpm?.companies ?? []
    const ranked = comps.map((c) => ({ name: c.name, score: cpmScores[c.id] ?? 0 })).sort((a, b) => b.score - a.score)
    const quad = ifeScore >= 2.5 && efeScore >= 2.5 ? "Grow and build" : ifeScore < 2.5 && efeScore < 2.5 ? "Harvest or divest" : "Hold and maintain"
    const f = (arr: Factor[] = []) => arr.filter((x) => x.name?.trim())
    reportResult("strategic-analysis", {
      score: pos,
      headline: `${userProfile.companyName}: IFE ${ifeScore.toFixed(2)}, EFE ${efeScore.toFixed(2)} puts it in the "${quad}" zone${ranked[0] ? `; CPM leader is ${ranked[0].name}` : ""}.`,
      metrics: [
        { label: "Position strength (0-100)", value: pos },
        { label: "IFE total weighted score", value: ifeScore.toFixed(2) },
        { label: "EFE total weighted score", value: efeScore.toFixed(2) },
        { label: "Internal-External zone", value: quad },
        ...ranked.map((r, i) => ({ label: `CPM #${i + 1}`, value: `${r.name} (${r.score.toFixed(2)})` })),
      ],
      highlights: [
        ...f(matrixData.ife?.strengths).sort((a, b) => b.weight * b.rating - a.weight * a.rating).slice(0, 2).map((x) => `Strength: ${x.name}`),
        ...f(matrixData.ife?.weaknesses).sort((a, b) => b.weight * b.rating - a.weight * a.rating).slice(0, 2).map((x) => `Weakness: ${x.name}`),
        ...f(matrixData.efe?.opportunities).sort((a, b) => b.weight * b.rating - a.weight * a.rating).slice(0, 2).map((x) => `Opportunity: ${x.name}`),
        ...f(matrixData.efe?.threats).sort((a, b) => b.weight * b.rating - a.weight * a.rating).slice(0, 2).map((x) => `Threat: ${x.name}`),
      ],
      tables: [
        { title: "IFE matrix", columns: ["Type", "Factor", "Weight", "Rating", "Weighted"], rows: [...f(matrixData.ife?.strengths).map((x) => ["Strength", x.name, x.weight, x.rating, (x.weight * x.rating).toFixed(2)]), ...f(matrixData.ife?.weaknesses).map((x) => ["Weakness", x.name, x.weight, x.rating, (x.weight * x.rating).toFixed(2)])] },
        { title: "EFE matrix", columns: ["Type", "Factor", "Weight", "Rating", "Weighted"], rows: [...f(matrixData.efe?.opportunities).map((x) => ["Opportunity", x.name, x.weight, x.rating, (x.weight * x.rating).toFixed(2)]), ...f(matrixData.efe?.threats).map((x) => ["Threat", x.name, x.weight, x.rating, (x.weight * x.rating).toFixed(2)])] },
      ],
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ifeScore, efeScore])

  const getScoreInterpretation = (score: number) => {
    if (score >= 3.5) return { text: "Strong", color: "text-green-400", bgColor: "bg-green-900/20" }
    if (score >= 3.0) return { text: "Above Average", color: "text-blue-400", bgColor: "bg-blue-900/20" }
    if (score >= 2.5) return { text: "Average", color: "text-yellow-400", bgColor: "bg-yellow-900/20" }
    if (score >= 2.0) return { text: "Below Average", color: "text-orange-400", bgColor: "bg-orange-900/20" }
    return { text: "Weak", color: "text-red-400", bgColor: "bg-red-900/20" }
  }

  const getStrategicPosition = () => {
    const internal = ifeScore / 4
    const external = efeScore / 4

    if (internal >= 2.5 && external >= 2.5) return "Growth Strategy"
    if (internal >= 2.5 && external < 2.5) return "Consolidation Strategy"
    if (internal < 2.5 && external >= 2.5) return "Turnaround Strategy"
    return "Defensive Strategy"
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white mb-2">Strategic Analysis Results</h2>
        <p className="text-slate-400">Comprehensive analysis of your strategic position</p>
      </div>

      {/* Strategic Position */}
      <Card className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 border-blue-600/50 p-6">
        <p className="text-slate-400 text-sm mb-2">Recommended Strategic Position</p>
        <p className="text-2xl font-bold text-blue-300">{getStrategicPosition()}</p>
        <p className="text-slate-400 text-xs mt-2">Based on your internal and external factor analysis</p>
      </Card>

      {/* Score Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className={`border-2 p-6 ${getScoreInterpretation(efeScore).bgColor} border-green-600/50`}>
          <p className="text-slate-400 text-sm mb-2">EFE Score</p>
          <p className={`text-3xl font-bold ${getScoreInterpretation(efeScore).color}`}>{efeScore.toFixed(2)}</p>
          <p className="text-slate-400 text-xs mt-2">{getScoreInterpretation(efeScore).text} External Position</p>
        </Card>

        <Card className={`border-2 p-6 ${getScoreInterpretation(ifeScore).bgColor} border-blue-600/50`}>
          <p className="text-slate-400 text-sm mb-2">IFE Score</p>
          <p className={`text-3xl font-bold ${getScoreInterpretation(ifeScore).color}`}>{ifeScore.toFixed(2)}</p>
          <p className="text-slate-400 text-xs mt-2">{getScoreInterpretation(ifeScore).text} Internal Position</p>
        </Card>

        <Card className="bg-purple-900/20 border-2 border-purple-600/50 p-6">
          <p className="text-slate-400 text-sm mb-2">Competitive Position</p>
          <p className="text-3xl font-bold text-purple-300">
            {Object.values(cpmScores).length > 0 ? Math.max(...Object.values(cpmScores)).toFixed(2) : "0.00"}
          </p>
          <p className="text-slate-400 text-xs mt-2">Best CPM Score</p>
        </Card>
      </div>

      {/* Detailed Results */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* EFE Details */}
        <Card className="bg-slate-700/50 border-slate-600 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">External Factors (EFE)</h3>
          <div className="space-y-3">
            <div>
              <p className="text-slate-400 text-sm mb-2 font-semibold">Top Opportunities</p>
              <ul className="space-y-1">
                {matrixData.efe?.opportunities
                  .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
                  .slice(0, 3)
                  .map((opp) => (
                    <li key={opp.id} className="text-slate-300 text-sm flex items-start gap-2">
                      <span className="text-green-400 mt-0.5">✓</span>
                      <span>{opp.name}</span>
                    </li>
                  ))}
              </ul>
            </div>
            <div className="pt-3 border-t border-slate-600">
              <p className="text-slate-400 text-sm mb-2 font-semibold">Top Threats</p>
              <ul className="space-y-1">
                {matrixData.efe?.threats
                  .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
                  .slice(0, 3)
                  .map((threat) => (
                    <li key={threat.id} className="text-slate-300 text-sm flex items-start gap-2">
                      <span className="text-red-400 mt-0.5">⚠</span>
                      <span>{threat.name}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </Card>

        {/* IFE Details */}
        <Card className="bg-slate-700/50 border-slate-600 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Internal Factors (IFE)</h3>
          <div className="space-y-3">
            <div>
              <p className="text-slate-400 text-sm mb-2 font-semibold">Top Strengths</p>
              <ul className="space-y-1">
                {matrixData.ife?.strengths
                  .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
                  .slice(0, 3)
                  .map((str) => (
                    <li key={str.id} className="text-slate-300 text-sm flex items-start gap-2">
                      <span className="text-blue-400 mt-0.5">★</span>
                      <span>{str.name}</span>
                    </li>
                  ))}
              </ul>
            </div>
            <div className="pt-3 border-t border-slate-600">
              <p className="text-slate-400 text-sm mb-2 font-semibold">Top Weaknesses</p>
              <ul className="space-y-1">
                {matrixData.ife?.weaknesses
                  .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
                  .slice(0, 3)
                  .map((weak) => (
                    <li key={weak.id} className="text-slate-300 text-sm flex items-start gap-2">
                      <span className="text-orange-400 mt-0.5">✕</span>
                      <span>{weak.name}</span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </Card>
      </div>

      {/* CPM Comparison */}
      {matrixData.cpm && (
        <Card className="bg-slate-700/50 border-slate-600 p-6">
          <h3 className="text-lg font-semibold text-white mb-4">Competitive Position (CPM)</h3>
          <div className="space-y-3">
            {matrixData.cpm.companies.map((company, index) => {
              const score = cpmScores[company.id] || 0
              const maxScore = Math.max(...Object.values(cpmScores))
              const percentage = (score / maxScore) * 100
              return (
                <div key={company.id}>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-slate-300 font-medium">{company.name}</span>
                    <span className="text-blue-400 font-semibold">{score.toFixed(2)}</span>
                  </div>
                  <div className="w-full bg-slate-600 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-400 h-full transition-all duration-300"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </Card>
      )}

      {/* AI Recommendations */}
      {!showRecommendations ? (
        <Button
          onClick={() => setShowRecommendations(true)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-all hover:shadow-lg"
        >
          Get AI-Powered Strategic Recommendations
        </Button>
      ) : (
        <AIRecommendations
          userProfile={userProfile}
          matrixData={matrixData}
          efeScore={efeScore}
          ifeScore={ifeScore}
          cpmScores={cpmScores}
        />
      )}
    </div>
  )
}
