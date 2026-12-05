"use client"

import { useState, useEffect, useRef } from "react"
import { askAI, sourceLabel } from "@/lib/suite/ai"
import { attachSectionAI, getSuiteState } from "@/lib/suite/store"
import { Markdown } from "@/components/suite/markdown"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import PDFReport from "./pdf-report"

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

export default function AIRecommendations({
  userProfile,
  matrixData,
  efeScore,
  ifeScore,
  cpmScores,
}: {
  userProfile: UserProfile
  matrixData: MatrixData
  efeScore: number
  ifeScore: number
  cpmScores: Record<string, number>
}) {
  const [recommendations, setRecommendations] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const [selectedStrategies, setSelectedStrategies] = useState<string[]>([])
  const [error, setError] = useState<string>("")
  const [source, setSource] = useState<string>()
  const forceRef = useRef(false)

  useEffect(() => {
    generateRecommendations()
  }, [])

  const generateRecommendations = async () => {
    try {
      setLoading(true)
      setError("")

      const prompt = `You are a strategic business consultant. Analyze the following strategic matrices for ${userProfile.companyName} in the ${userProfile.industry} industry and provide specific, actionable strategic recommendations.

EXTERNAL FACTOR EVALUATION (EFE) - Score: ${efeScore.toFixed(2)}/4.0
Top Opportunities: ${matrixData.efe?.opportunities
        .filter((o) => o.name.trim())
        .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
        .slice(0, 3)
        .map((o) => o.name)
        .join(", ")}
Top Threats: ${matrixData.efe?.threats
        .filter((t) => t.name.trim())
        .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
        .slice(0, 3)
        .map((t) => t.name)
        .join(", ")}

INTERNAL FACTOR EVALUATION (IFE) - Score: ${ifeScore.toFixed(2)}/4.0
Top Strengths: ${matrixData.ife?.strengths
        .filter((s) => s.name.trim())
        .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
        .slice(0, 3)
        .map((s) => s.name)
        .join(", ")}
Top Weaknesses: ${matrixData.ife?.weaknesses
        .filter((w) => w.name.trim())
        .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
        .slice(0, 3)
        .map((w) => w.name)
        .join(", ")}

COMPETITIVE POSITION: ${Object.entries(cpmScores)
        .map(([id, score]) => `${matrixData.cpm?.companies.find((c) => c.id === id)?.name}: ${score.toFixed(2)}`)
        .join(", ")}

Based on this analysis, provide:
1. Overall Strategic Position Assessment (2-3 sentences)
2. Three Specific Strategic Recommendations with implementation steps
3. Key Strategic Options to consider (SO, ST, WO, WT strategies)
4. Risk Mitigation Strategies
5. Success Metrics to track

Format your response clearly with headers and bullet points.`

      const saved = getSuiteState().results["strategic-analysis"]?.sections?.find((x) => x.id === "ai")?.ai
      if (saved?.text && !forceRef.current) {
        setRecommendations(saved.text)
        setSource(saved.source)
        return
      }
      forceRef.current = false
      const a = await askAI({ task: "strategic-analysis", prompt, payload: { ife: ifeScore, efe: efeScore } })
      setRecommendations(a.text)
      setSource(a.source)
      attachSectionAI("strategic-analysis", "ai", "AI strategic recommendations", a.text, a.source)
    } catch (error) {
      console.error("Error generating recommendations:", error)
      setError("Unable to generate AI recommendations. Please try again.")
      setRecommendations(
        "Strategic recommendations could not be generated at this time. Please review your matrix analysis manually.",
      )
    } finally {
      setLoading(false)
    }
  }

  const strategicOptions = [
    {
      id: "so",
      name: "SO Strategy (Strengths-Opportunities)",
      description: "Leverage strengths to capitalize on opportunities",
    },
    {
      id: "st",
      name: "ST Strategy (Strengths-Threats)",
      description: "Use strengths to mitigate threats",
    },
    {
      id: "wo",
      name: "WO Strategy (Weaknesses-Opportunities)",
      description: "Overcome weaknesses to pursue opportunities",
    },
    {
      id: "wt",
      name: "WT Strategy (Weaknesses-Threats)",
      description: "Minimize weaknesses and avoid threats",
    },
  ]

  const downloadJSONReport = () => {
    const report = {
      userProfile,
      matrices: matrixData,
      scores: { efeScore, ifeScore, cpmScores },
      selectedStrategies,
      recommendations,
      generatedAt: new Date().toISOString(),
    }
    const dataStr = JSON.stringify(report, null, 2)
    const dataBlob = new Blob([dataStr], { type: "application/json" })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement("a")
    link.href = url
    link.download = `strategic-analysis-${userProfile.companyName}-${new Date().toISOString().split("T")[0]}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">AI-Powered Strategic Recommendations</h2>
        <p className="text-muted-foreground">Personalized recommendations based on your matrix analysis</p>
      </div>

      {loading ? (
        <Card className="bg-muted/60 border-border p-8 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Spinner />
            <p className="text-foreground/80">Analyzing your strategic position...</p>
          </div>
        </Card>
      ) : (
        <>
          {error && (
            <Card className="bg-red-50 border-red-200 p-4">
              <p className="text-red-600 text-sm">{error}</p>
            </Card>
          )}

          {/* AI Recommendations */}
          <Card className="bg-muted/60 border-border p-6">
            <div className="prose prose-invert max-w-none">
              <Markdown className="text-foreground/80">{recommendations}</Markdown>
              <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Source: {sourceLabel(source)}</span>
                <button onClick={() => { forceRef.current = true; generateRecommendations() }} className="rounded border border-border px-2.5 py-1 text-foreground/80 hover:bg-muted">Regenerate</button>
              </div>
            </div>
          </Card>

          {/* Strategic Options Selection */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-4">Select Strategic Options to Pursue</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {strategicOptions.map((option) => (
                <Card
                  key={option.id}
                  className={`border-2 cursor-pointer transition-all p-4 ${
                    selectedStrategies.includes(option.id)
                      ? "bg-primary/20 border-primary"
                      : "bg-muted/60 border-border hover:border-border"                  }`}
                  onClick={() =>
                    setSelectedStrategies((prev) =>
                      prev.includes(option.id) ? prev.filter((id) => id !== option.id) : [...prev, option.id],
                    )
                  }
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-5 h-5 rounded border-2 mt-1 flex items-center justify-center flex-shrink-0 ${
                        selectedStrategies.includes(option.id) ? "bg-primary border-primary" : "border-border"
                      }`}
                    >
                      {selectedStrategies.includes(option.id) && <span className="text-foreground text-sm">✓</span>}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">{option.name}</p>
                      <p className="text-muted-foreground text-sm">{option.description}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <Button
                onClick={() => window.print()}
                className="bg-muted hover:bg-muted text-foreground font-semibold py-2 rounded-lg transition-colors"
              >
                🖨 Print Report
              </Button>
              <Button
                onClick={downloadJSONReport}
                className="bg-primary hover:bg-primary/90 text-white font-semibold py-2 rounded-lg transition-colors"
              >
                ⬇ Download JSON
              </Button>
              <PDFReport
                userProfile={userProfile}
                matrixData={matrixData}
                efeScore={efeScore}
                ifeScore={ifeScore}
                cpmScores={cpmScores}
                recommendations={recommendations}
                selectedStrategies={selectedStrategies}
              />
            </div>
          </div>

          {/* Hidden report content for PDF generation */}
          <div id="report-content" className="hidden">
            <div style={{ padding: "40px", backgroundColor: "white", color: "black" }}>
              <h1 style={{ fontSize: "28px", marginBottom: "20px", color: "#1e40af" }}>
                {userProfile.companyName} - Strategic Analysis Report
              </h1>
              <p style={{ marginBottom: "10px" }}>
                <strong>Industry:</strong> {userProfile.industry}
              </p>
              <p style={{ marginBottom: "10px" }}>
                <strong>Analyst:</strong> {userProfile.username}
              </p>
              <p style={{ marginBottom: "20px", color: "#666" }}>
                <strong>Generated:</strong> {new Date().toLocaleDateString()}
              </p>

              <h2 style={{ fontSize: "20px", marginTop: "30px", marginBottom: "15px", color: "#1e40af" }}>
                Matrix Scores
              </h2>
              <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "20px" }}>
                <tbody>
                  <tr style={{ backgroundColor: "#f0f0f0" }}>
                    <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "left" }}>Matrix</th>
                    <th style={{ border: "1px solid #ddd", padding: "10px", textAlign: "center" }}>Score</th>
                  </tr>
                  <tr>
                    <td style={{ border: "1px solid #ddd", padding: "10px" }}>EFE (External Factors)</td>
                    <td style={{ border: "1px solid #ddd", padding: "10px", textAlign: "center", fontWeight: "bold" }}>
                      {efeScore.toFixed(2)}/4.0
                    </td>
                  </tr>
                  <tr>
                    <td style={{ border: "1px solid #ddd", padding: "10px" }}>IFE (Internal Factors)</td>
                    <td style={{ border: "1px solid #ddd", padding: "10px", textAlign: "center", fontWeight: "bold" }}>
                      {ifeScore.toFixed(2)}/4.0
                    </td>
                  </tr>
                </tbody>
              </table>

              <h2 style={{ fontSize: "20px", marginTop: "30px", marginBottom: "15px", color: "#1e40af" }}>
                AI Recommendations
              </h2>
              <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.6", marginBottom: "20px" }}>{recommendations}</div>

              <h2 style={{ fontSize: "20px", marginTop: "30px", marginBottom: "15px", color: "#1e40af" }}>
                Selected Strategic Options
              </h2>
              <ul style={{ marginBottom: "20px" }}>
                {selectedStrategies.map((strategy) => {
                  const option = strategicOptions.find((o) => o.id === strategy)
                  return (
                    <li key={strategy} style={{ marginBottom: "10px" }}>
                      <strong>{option?.name}</strong>: {option?.description}
                    </li>
                  )
                })}
              </ul>

              <div
                style={{
                  marginTop: "40px",
                  paddingTop: "20px",
                  borderTop: "1px solid #ddd",
                  textAlign: "center",
                  color: "#999",
                  fontSize: "12px",
                }}
              >
                <p>This report was generated by Strategic Analysis AI System</p>
                <p>Confidential - For Internal Use Only</p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
