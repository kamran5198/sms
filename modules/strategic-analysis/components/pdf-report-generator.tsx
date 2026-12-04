"use client"

import { Button } from "@/components/ui/button"
import { Download } from "lucide-react"
import html2canvas from "html2canvas-pro"
import jsPDF from "jspdf"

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

interface PDFReportGeneratorProps {
  userProfile: UserProfile
  matrixData: MatrixData
  efeScore: number
  ifeScore: number
  cpmScores: Record<string, number>
  strategicPosition: string
  recommendations: string
}

export default function PDFReportGenerator({
  userProfile,
  matrixData,
  efeScore,
  ifeScore,
  cpmScores,
  strategicPosition,
  recommendations,
}: PDFReportGeneratorProps) {
  const generatePDF = async () => {
    try {
      // Create a temporary container for the report
      const reportElement = document.createElement("div")
      reportElement.style.padding = "40px"
      reportElement.style.backgroundColor = "white"
      reportElement.style.color = "black"
      reportElement.style.fontFamily = "Arial, sans-serif"
      reportElement.style.width = "800px"

      reportElement.innerHTML = `
        <div style="text-align: center; margin-bottom: 40px; border-bottom: 3px solid #1e40af; padding-bottom: 20px;">
          <h1 style="margin: 0; color: #1e40af; font-size: 28px;">${userProfile.companyName}</h1>
          <p style="margin: 5px 0; color: #666; font-size: 14px;">Strategic Analysis Report</p>
          <p style="margin: 5px 0; color: #999; font-size: 12px;">Industry: ${userProfile.industry}</p>
          <p style="margin: 5px 0; color: #999; font-size: 12px;">Generated: ${new Date().toLocaleDateString()}</p>
        </div>

        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px;">Executive Summary</h2>
          <p style="margin: 10px 0; line-height: 1.6;">
            <strong>Strategic Position:</strong> ${strategicPosition}
          </p>
          <p style="margin: 10px 0; line-height: 1.6;">
            <strong>Analyst:</strong> ${userProfile.username}
          </p>
        </div>

        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px;">Matrix Scores</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <tr style="background-color: #f0f0f0;">
              <th style="border: 1px solid #ddd; padding: 10px; text-align: left;">Matrix</th>
              <th style="border: 1px solid #ddd; padding: 10px; text-align: center;">Score</th>
              <th style="border: 1px solid #ddd; padding: 10px; text-align: left;">Interpretation</th>
            </tr>
            <tr>
              <td style="border: 1px solid #ddd; padding: 10px;">EFE (External Factors)</td>
              <td style="border: 1px solid #ddd; padding: 10px; text-align: center; font-weight: bold; color: #1e40af;">${efeScore.toFixed(2)}</td>
              <td style="border: 1px solid #ddd; padding: 10px;">${getScoreInterpretation(efeScore)}</td>
            </tr>
            <tr style="background-color: #f9f9f9;">
              <td style="border: 1px solid #ddd; padding: 10px;">IFE (Internal Factors)</td>
              <td style="border: 1px solid #ddd; padding: 10px; text-align: center; font-weight: bold; color: #1e40af;">${ifeScore.toFixed(2)}</td>
              <td style="border: 1px solid #ddd; padding: 10px;">${getScoreInterpretation(ifeScore)}</td>
            </tr>
          </table>
        </div>

        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px;">EFE Matrix Analysis</h2>
          <h3 style="color: #333; margin-top: 15px;">Opportunities</h3>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${matrixData.efe?.opportunities
              .filter((o) => o.name.trim())
              .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
              .slice(0, 5)
              .map(
                (opp) =>
                  `<li style="margin: 5px 0;">${opp.name} (Weight: ${opp.weight.toFixed(2)}, Rating: ${opp.rating})</li>`,
              )
              .join("")}
          </ul>
          <h3 style="color: #333; margin-top: 15px;">Threats</h3>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${matrixData.efe?.threats
              .filter((t) => t.name.trim())
              .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
              .slice(0, 5)
              .map(
                (threat) =>
                  `<li style="margin: 5px 0;">${threat.name} (Weight: ${threat.weight.toFixed(2)}, Rating: ${threat.rating})</li>`,
              )
              .join("")}
          </ul>
        </div>

        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px;">IFE Matrix Analysis</h2>
          <h3 style="color: #333; margin-top: 15px;">Strengths</h3>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${matrixData.ife?.strengths
              .filter((s) => s.name.trim())
              .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
              .slice(0, 5)
              .map(
                (str) =>
                  `<li style="margin: 5px 0;">${str.name} (Weight: ${str.weight.toFixed(2)}, Rating: ${str.rating})</li>`,
              )
              .join("")}
          </ul>
          <h3 style="color: #333; margin-top: 15px;">Weaknesses</h3>
          <ul style="margin: 10px 0; padding-left: 20px;">
            ${matrixData.ife?.weaknesses
              .filter((w) => w.name.trim())
              .sort((a, b) => b.weight * b.rating - a.weight * a.rating)
              .slice(0, 5)
              .map(
                (weak) =>
                  `<li style="margin: 5px 0;">${weak.name} (Weight: ${weak.weight.toFixed(2)}, Rating: ${weak.rating})</li>`,
              )
              .join("")}
          </ul>
        </div>

        <div style="margin-bottom: 30px;">
          <h2 style="color: #1e40af; border-bottom: 2px solid #1e40af; padding-bottom: 10px;">CPM Analysis</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
            <tr style="background-color: #f0f0f0;">
              <th style="border: 1px solid #ddd; padding: 10px; text-align: left;">Company</th>
              <th style="border: 1px solid #ddd; padding: 10px; text-align: center;">Weighted Score</th>
            </tr>
            ${matrixData.cpm?.companies
              .map(
                (company) => `
              <tr>
                <td style="border: 1px solid #ddd; padding: 10px;">${company.name}</td>
                <td style="border: 1px solid #ddd; padding: 10px; text-align: center; font-weight: bold; color: #1e40af;">${(cpmScores[company.id] || 0).toFixed(2)}</td>
              </tr>
            `,
              )
              .join("")}
          </table>
        </div>

        <div style="margin-bottom: 30px; background-color: #f0f7ff; padding: 20px; border-left: 4px solid #1e40af;">
          <h2 style="color: #1e40af; margin-top: 0;">AI-Powered Recommendations</h2>
          <div style="line-height: 1.8; color: #333;">
            ${recommendations.replace(/\n/g, "<br/>")}
          </div>
        </div>

        <div style="margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #999; font-size: 12px;">
          <p>This report was generated by Strategic Analysis AI System</p>
          <p>Confidential - For Internal Use Only</p>
        </div>
      `

      // Append to body temporarily
      document.body.appendChild(reportElement)

      // Convert to canvas
      const canvas = await html2canvas(reportElement, {
        backgroundColor: "white",
        scale: 2,
      })

      // Remove temporary element
      document.body.removeChild(reportElement)

      // Create PDF
      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      })

      const imgWidth = 210 // A4 width in mm
      const pageHeight = 297 // A4 height in mm
      let heightLeft = canvas.height * (imgWidth / canvas.width)
      let position = 0

      // Add image to PDF with pagination
      pdf.addImage(imgData, "PNG", 0, position, imgWidth, heightLeft)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - canvas.height * (imgWidth / canvas.width)
        pdf.addPage()
        pdf.addImage(imgData, "PNG", 0, position, imgWidth, heightLeft)
        heightLeft -= pageHeight
      }

      // Download PDF
      pdf.save(`${userProfile.companyName}_Strategic_Analysis_${new Date().toISOString().split("T")[0]}.pdf`)
    } catch (error) {
      console.error("Error generating PDF:", error)
      alert("Error generating PDF. Please try again.")
    }
  }

  return (
    <Button
      onClick={generatePDF}
      className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 rounded-lg flex items-center justify-center gap-2 transition-all"
    >
      <Download size={18} />
      Download PDF Report
    </Button>
  )
}

function getScoreInterpretation(score: number): string {
  if (score >= 3.5) return "Strong"
  if (score >= 3.0) return "Above Average"
  if (score >= 2.5) return "Average"
  if (score >= 2.0) return "Below Average"
  return "Weak"
}
