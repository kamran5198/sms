"use client"

import { useGame } from "@/modules/strategic-thinking/lib/game-context"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts"
import ForceNetwork from "../force-network"
import AIAdvisor from "../ai-advisor"
import { Download } from "lucide-react"
import { useEffect } from "react"
import { reportResult } from "@/lib/suite/store"
import { SectionPdfButton } from "@/components/suite/report-menu"

export default function ReflectionPhase() {
  const { gameState, nextPhase, resetGame } = useGame()

  const chartData = [
    {
      name: "Profitability",
      value: gameState.metrics.profitability,
    },
    {
      name: "Innovation",
      value: gameState.metrics.innovation,
    },
    {
      name: "Adaptability",
      value: gameState.metrics.adaptability,
    },
    {
      name: "Stakeholder",
      value: gameState.metrics.stakeholderSatisfaction,
    },
  ]

  const totalScore = gameState.strategicAwarenessScore + gameState.complexityScore

  useEffect(() => {
    const m = gameState.metrics
    const vals = [m.profitability, m.innovation, m.adaptability, m.stakeholderSatisfaction]
    const avg = Math.round(vals.reduce((a, b) => a + b, 0) / 4)
    const spread = Math.max(...vals) - Math.min(...vals)
    const balance = Math.max(0, Math.min(100, Math.round(avg - spread / 4)))
    reportResult("strategic-thinking", {
      score: balance,
      headline: `Round ${gameState.round}: average health ${avg}/100 with a ${spread}-point spread between the strongest and weakest metric${gameState.selectedDecision ? `; last decision "${gameState.selectedDecision.title}"` : ""}.`,
      metrics: [
        { label: "Strategic balance (0-100)", value: balance },
        { label: "Round", value: gameState.round },
        { label: "Profitability", value: m.profitability },
        { label: "Innovation", value: m.innovation },
        { label: "Adaptability", value: m.adaptability },
        { label: "Stakeholder satisfaction", value: m.stakeholderSatisfaction },
        { label: "Strategic awareness score", value: gameState.strategicAwarenessScore },
        { label: "Complexity score", value: gameState.complexityScore },
      ],
      highlights: [
        `Forces scanned: ${gameState.selectedForces.map((f) => `${f.name}${f.complexity ? ` (${f.complexity})` : ""}`).join(", ") || "none"}.`,
        gameState.selectedDecision ? `Decision: ${gameState.selectedDecision.title}. ${gameState.selectedDecision.futureImplications ?? ""}` : "No decision recorded.",
        gameState.shockEvent ? `Shock absorbed: ${gameState.shockEvent.title}.` : "No shock event this round.",
      ],
      sections: [
        {
          id: `round-${gameState.round}`,
          title: `Round ${gameState.round}: scan, decide, absorb`,
          headline: `Strategic balance ${balance}/100 at the end of round ${gameState.round}.`,
          metrics: [
            { label: "Profitability", value: m.profitability },
            { label: "Innovation", value: m.innovation },
            { label: "Adaptability", value: m.adaptability },
            { label: "Stakeholder satisfaction", value: m.stakeholderSatisfaction },
          ],
          highlights: [
            `Forces scanned: ${gameState.selectedForces.map((f) => `${f.name}${f.complexity ? ` (${f.complexity})` : ""}`).join(", ") || "none"}.`,
            gameState.selectedDecision ? `Decision: ${gameState.selectedDecision.title}.` : "No decision recorded.",
            gameState.shockEvent ? `Shock: ${gameState.shockEvent.title}.` : "No shock event.",
          ],
        },
      ],
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gameState.round, gameState.metrics])

  const downloadPDF = async () => {
    try {
      const { jsPDF } = await import("jspdf")
      const doc = new jsPDF()

      // Title
      doc.setFontSize(20)
      doc.text("MindMesh Strategic Decision Report", 20, 20)

      // Round and Score Info
      doc.setFontSize(12)
      doc.text(`Round: ${gameState.round}`, 20, 35)
      doc.text(`Total Score: ${totalScore}`, 20, 45)
      doc.text(`Difficulty Level: ${gameState.difficultyLevel.toFixed(1)}`, 20, 55)

      // Scores Section
      doc.setFontSize(14)
      doc.text("Scores", 20, 70)
      doc.setFontSize(11)
      doc.text(`Strategic Awareness: ${gameState.strategicAwarenessScore} points`, 25, 80)
      doc.text(`Complexity Bonus: ${gameState.complexityScore} points`, 25, 90)

      // Selected Forces
      doc.setFontSize(14)
      doc.text("Environmental Forces Identified", 20, 105)
      doc.setFontSize(10)
      let yPos = 115
      gameState.selectedForces.forEach((force) => {
        doc.text(`• ${force.name} (${force.complexity || "Not assessed"})`, 25, yPos)
        yPos += 8
      })

      // Decision Made
      doc.setFontSize(14)
      doc.text("Strategic Decision", 20, yPos + 10)
      doc.setFontSize(10)
      doc.text(`Decision: ${gameState.selectedDecision?.title || "Not made"}`, 25, yPos + 20)
      if (gameState.selectedDecision?.description) {
        const wrappedText = doc.splitTextToSize(gameState.selectedDecision.description, 160)
        doc.text(wrappedText, 25, yPos + 30)
      }

      // Performance Metrics
      yPos = yPos + 50
      doc.setFontSize(14)
      doc.text("Performance Metrics", 20, yPos)
      doc.setFontSize(10)
      doc.text(`Profitability: ${gameState.metrics.profitability}/100`, 25, yPos + 10)
      doc.text(`Innovation: ${gameState.metrics.innovation}/100`, 25, yPos + 20)
      doc.text(`Adaptability: ${gameState.metrics.adaptability}/100`, 25, yPos + 30)
      doc.text(`Stakeholder Satisfaction: ${gameState.metrics.stakeholderSatisfaction}/100`, 25, yPos + 40)

      // Shock Event
      if (gameState.shockEvent) {
        yPos = yPos + 55
        doc.setFontSize(14)
        doc.text("Shock Event", 20, yPos)
        doc.setFontSize(10)
        doc.text(`Event: ${gameState.shockEvent.title}`, 25, yPos + 10)
        const wrappedEvent = doc.splitTextToSize(gameState.shockEvent.description, 160)
        doc.text(wrappedEvent, 25, yPos + 20)
      }

      // Save PDF
      doc.save(`MindMesh-Report-Round-${gameState.round}.pdf`)
    } catch (error) {
      console.error("[v0] Error generating PDF:", error)
    }
  }

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Reflection & Learning Phase</h2>
        <p className="text-foreground/80">
          Review your decisions and understand the interconnected impacts of your choices.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="bg-card border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Strategic Awareness</p>
          <p className="text-2xl font-bold text-primary">{gameState.strategicAwarenessScore}</p>
        </Card>
        <Card className="bg-card border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Complexity Bonus</p>
          <p className="text-2xl font-bold text-violet-700">{gameState.complexityScore}</p>
        </Card>
        <Card className="bg-card border-border p-4">
          <p className="text-sm text-muted-foreground mb-1">Total Score</p>
          <p className="text-2xl font-bold text-emerald-600">{totalScore}</p>
        </Card>
      </div>

      {gameState.shockEvent && (
        <Card className="bg-red-50 border-red-200 p-4">
          <h3 className="font-bold text-red-600 mb-2">Shock Event This Round</h3>
          <p className="text-sm text-foreground/80 mb-2">{gameState.shockEvent.title}</p>
          <p className="text-xs text-muted-foreground">{gameState.shockEvent.description}</p>
        </Card>
      )}

      <AIAdvisor />

      <Card className="bg-card border-border p-6">
        <h3 className="font-bold text-foreground mb-4">Force Network Interconnections</h3>
        <p className="text-sm text-muted-foreground mb-4">
          This network shows how the environmental forces you identified interact with each other. Thicker connections
          indicate stronger interdependencies.
        </p>
        <ForceNetwork forces={gameState.selectedForces} width={600} height={400} />
      </Card>

      <Card className="bg-card border-border p-6">
        <h3 className="font-bold text-foreground mb-4">Performance Metrics</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
            <XAxis dataKey="name" stroke="var(--muted-foreground)" />
            <YAxis stroke="var(--muted-foreground)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--card)",
                border: "1px solid var(--border)",
                borderRadius: "8px",
              }}
              labelStyle={{ color: "var(--foreground)" }}
            />
            <Bar dataKey="value" fill="var(--primary)" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <Card className="bg-card border-border p-4">
        <h3 className="font-bold text-foreground mb-3">Key Insights</h3>
        <div className="space-y-2 text-sm text-foreground/80">
          <p>
            ✓ You identified {gameState.selectedForces.length} environmental forces, earning{" "}
            {gameState.strategicAwarenessScore} awareness points.
          </p>
          <p>
            ✓ You marked {gameState.selectedForces.filter((f) => f.complexity === "Complex").length} forces as Complex,
            demonstrating non-linear thinking.
          </p>
          <p>
            ✓ Your decision: <span className="text-primary font-semibold">{gameState.selectedDecision?.title}</span>
          </p>
          <p className="mt-3 text-muted-foreground">
            Strategic insight: The interconnection between {gameState.selectedForces.map((f) => f.name).join(", ")}{" "}
            shaped your outcomes. Non-linear thinking means recognizing these ripple effects across systems.
          </p>
        </div>
      </Card>

      <div className="flex flex-wrap justify-between items-center mt-8 gap-2">
        <Button
          onClick={resetGame}
          variant="outline"
          className="border-border text-foreground/80 hover:bg-card bg-transparent"
        >
          Start New Game
        </Button>
        <SectionPdfButton id="strategic-thinking" section={`round-${gameState.round}`} label={`Round ${gameState.round} PDF`} className="h-10 px-4 text-sm" />
        <Button onClick={downloadPDF} className="bg-secondary hover:bg-secondary/90 text-white flex items-center gap-2">
          <Download size={18} />
          Download Report (PDF)
        </Button>
        <Button onClick={nextPhase} className="bg-primary hover:bg-primary/90 text-white">
          Next Round
        </Button>
      </div>
    </div>
  )
}
