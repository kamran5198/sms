"use client"

import { Button } from "@/components/ui/button"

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

interface ReportProps {
  userProfile: UserProfile
  matrixData: MatrixData
  efeScore: number
  ifeScore: number
  cpmScores: Record<string, number>
  recommendations: string
  selectedStrategies: string[]
}

export default function PDFReport({
  userProfile,
  matrixData,
  efeScore,
  ifeScore,
  cpmScores,
  recommendations,
  selectedStrategies,
}: ReportProps) {
  const generatePDF = async () => {
    try {
      const { jsPDF } = await import("jspdf")
      const html2canvas = (await import("html2canvas-pro")).default

      const element = document.getElementById("report-content")
      if (!element) return

      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "white",
      })

      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      })

      const imgWidth = 210
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight

      let position = 0

      pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
      heightLeft -= 297

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, imgHeight)
        heightLeft -= 297
      }

      const pageCount = pdf.getNumberOfPages()
      pdf.setPage(pageCount)
      pdf.setFontSize(9)
      pdf.setTextColor(100, 100, 100)
      pdf.text("Designed by Dr. Kamran Hameed & Mr. Aly Raza Syed", 105, 285, { align: "center" })

      pdf.save(`strategic-analysis-${userProfile.companyName}-${new Date().toISOString().split("T")[0]}.pdf`)
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Failed to generate PDF. Please try again.")
    }
  }

  return (
    <Button
      onClick={generatePDF}
      className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg transition-colors w-full"
    >
      📥 Download PDF Report
    </Button>
  )
}
