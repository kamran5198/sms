"use client"

import { useState } from "react"
import { downloadModuleReport } from "@/lib/suite/report"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { exportResultsAsJSON, exportResultsAsCSV, downloadFile } from "@/modules/competitive-advantage/lib/export"
import { trackEvent } from "@/modules/competitive-advantage/lib/analytics"
import type { FrameworkAnalysis } from "@/modules/competitive-advantage/lib/calculations"

interface ExportResultsProps {
  frameworks: FrameworkAnalysis[]
  overallScore: number
}

export default function ExportResults({ frameworks, overallScore }: ExportResultsProps) {
  const [isExporting, setIsExporting] = useState(false)

  const handleExportJSON = async () => {
    setIsExporting(true)
    try {
      const content = exportResultsAsJSON(frameworks, overallScore)
      downloadFile(content, "assessment-results.json", "application/json")
      trackEvent("results_exported", { format: "json" })
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportCSV = async () => {
    setIsExporting(true)
    try {
      const content = exportResultsAsCSV(frameworks, overallScore)
      downloadFile(content, "assessment-results.csv", "text/csv")
      trackEvent("results_exported", { format: "csv" })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <Card className="border-slate-200 dark:border-slate-800">
      <CardHeader>
        <CardTitle>Export Results</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-slate-600 dark:text-slate-400 mb-4">
          Download your assessment results for further analysis or sharing.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => downloadModuleReport("competitive-advantage")} className="flex-1 bg-primary text-primary-foreground">
            Download PDF report
          </Button>
          <Button
            onClick={handleExportJSON}
            disabled={isExporting}
            variant="outline"
            className="flex-1 border-slate-200 dark:border-slate-800 bg-transparent"
          >
            {isExporting ? "Exporting..." : "Export as JSON"}
          </Button>
          <Button
            onClick={handleExportCSV}
            disabled={isExporting}
            variant="outline"
            className="flex-1 border-slate-200 dark:border-slate-800 bg-transparent"
          >
            {isExporting ? "Exporting..." : "Export as CSV"}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
