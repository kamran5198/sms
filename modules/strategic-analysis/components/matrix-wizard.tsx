"use client"

import { usePersistentState } from "@/lib/suite/store"
import EFEMatrix from "./matrices/efe-matrix"
import IFEMatrix from "./matrices/ife-matrix"
import CPMMatrix from "./matrices/cpm-matrix"
import ResultsAnalysis from "./results-analysis"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

interface UserProfile {
  username: string
  companyName: string
  industry: string
}

interface MatrixData {
  efe?: any
  ife?: any
  cpm?: any
}

export default function MatrixWizard({ userProfile }: { userProfile: UserProfile }) {
  const [currentStep, setCurrentStep] = usePersistentState("strategic-analysis:step", 0)
  const [matrixData, setMatrixData] = usePersistentState<MatrixData>("strategic-analysis:data", {})

  const steps = [
    { title: "EFE Matrix", description: "External Factor Evaluation" },
    { title: "IFE Matrix", description: "Internal Factor Evaluation" },
    { title: "CPM Matrix", description: "Competitive Profile Matrix" },
    { title: "Analysis", description: "Results & Recommendations" },
  ]

  const handleEFEComplete = (data: any) => {
    setMatrixData((prev) => ({ ...prev, efe: data }))
    setCurrentStep(1)
  }

  const handleIFEComplete = (data: any) => {
    setMatrixData((prev) => ({ ...prev, ife: data }))
    setCurrentStep(2)
  }

  const handleCPMComplete = (data: any) => {
    setMatrixData((prev) => ({ ...prev, cpm: data }))
    setCurrentStep(3)
  }

  const handlePrevious = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">{userProfile.companyName}</h1>
          <p className="text-slate-400">Strategic Analysis for {userProfile.industry} Industry</p>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold mb-2 transition-colors ${
                    index <= currentStep ? "bg-blue-600 text-white" : "bg-slate-700 text-slate-400"
                  }`}
                >
                  {index + 1}
                </div>
                <p className="text-xs md:text-sm text-slate-300 text-center">{step.title}</p>
              </div>
            ))}
          </div>
          <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
            />
          </div>
        </div>

        {/* Content */}
        <Card className="bg-slate-800 border-slate-700 shadow-2xl">
          <div className="p-6 md:p-8">
            {currentStep === 0 && <EFEMatrix onComplete={handleEFEComplete} />}
            {currentStep === 1 && <IFEMatrix onComplete={handleIFEComplete} />}
            {currentStep === 2 && <CPMMatrix onComplete={handleCPMComplete} />}
            {currentStep === 3 && <ResultsAnalysis userProfile={userProfile} matrixData={matrixData} />}

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-6 border-t border-slate-700">
              <Button
                onClick={handlePrevious}
                disabled={currentStep === 0}
                variant="outline"
                className="border-slate-600 text-slate-300 hover:bg-slate-700 bg-transparent"
              >
                Previous
              </Button>
              <p className="text-slate-400 text-sm">
                Step {currentStep + 1} of {steps.length}
              </p>
            </div>
          </div>
        </Card>

        <div className="text-center mt-8 pt-6">
          <p className="text-slate-500 text-xs">
            Designed by <span className="text-blue-400 font-semibold">Dr. Kamran Hameed</span> &{" "}
            <span className="text-blue-400 font-semibold">Mr. Aly Raza Syed</span>
          </p>
        </div>
      </div>
    </div>
  )
}
