import type { FrameworkAnalysis } from "./calculations"

export function exportResultsAsJSON(frameworks: FrameworkAnalysis[], overallScore: number): string {
  const exportData = {
    exportDate: new Date().toISOString(),
    overallScore: overallScore.toFixed(1),
    frameworks: frameworks.map((f) => ({
      framework: f.framework,
      name: f.name,
      score: f.score,
      maxScore: f.maxScore,
      percentage: f.percentage.toFixed(1),
      indicators: f.indicators.map((ind) => ({
        indicator: ind.indicator,
        score: ind.score,
        maxScore: ind.maxScore,
        percentage: ind.percentage.toFixed(1),
      })),
    })),
  }

  return JSON.stringify(exportData, null, 2)
}

export function exportResultsAsCSV(frameworks: FrameworkAnalysis[], overallScore: number): string {
  let csv = "Quantum Logistics - Competitive Advantage Assessment Results\n"
  csv += `Export Date: ${new Date().toLocaleDateString()}\n\n`

  csv += "Overall Score\n"
  csv += `${overallScore.toFixed(1)}%\n\n`

  csv += "Framework Scores\n"
  csv += "Framework,Score,Max Score,Percentage\n"

  frameworks.forEach((f) => {
    csv += `${f.name},${f.score},${f.maxScore},${f.percentage.toFixed(1)}%\n`
  })

  csv += "\nDetailed Indicator Scores\n"
  csv += "Framework,Indicator,Score,Max Score,Percentage\n"

  frameworks.forEach((f) => {
    f.indicators.forEach((ind) => {
      csv += `${f.name},${ind.indicator},${ind.score},${ind.maxScore},${ind.percentage.toFixed(1)}%\n`
    })
  })

  return csv
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
