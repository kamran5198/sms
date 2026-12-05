"use client"

import type React from "react"

import { useState } from "react"
import { useSuite } from "@/lib/suite/store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"

interface UserProfile {
  username: string
  companyName: string
  industry: string
}

export default function UserProfileSetup({ onComplete }: { onComplete: (profile: UserProfile) => void }) {
  const participant = useSuite().participant
  const [formData, setFormData] = useState({
    username: participant?.name ?? "",
    companyName: participant?.organisation ?? "",
    industry: "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    if (!formData.username.trim()) newErrors.username = "Username is required"
    if (!formData.companyName.trim()) newErrors.companyName = "Company name is required"
    if (!formData.industry.trim()) newErrors.industry = "Industry is required"
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (validateForm()) {
      onComplete(formData)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/40 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-foreground mb-2">Strategic Analysis</h1>
          <p className="text-muted-foreground">Begin your strategic planning journey</p>
        </div>

        <Card className="bg-card border-border shadow-2xl">
          <div className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-foreground">
                  Your Name
                </Label>
                <Input
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="bg-muted border-border text-foreground placeholder:text-slate-500"
                />
                {errors.username && <p className="text-red-600 text-sm">{errors.username}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyName" className="text-foreground">
                  Company Name
                </Label>
                <Input
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  className="bg-muted border-border text-foreground placeholder:text-slate-500"
                />
                {errors.companyName && <p className="text-red-600 text-sm">{errors.companyName}</p>}
              </div>

              <div className="space-y-2">
                <Label htmlFor="industry" className="text-foreground">
                  Industry
                </Label>
                <Input
                  id="industry"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  placeholder="e.g., Technology, Healthcare, Retail"
                  className="bg-muted border-border text-foreground placeholder:text-slate-500"
                />
                {errors.industry && <p className="text-red-600 text-sm">{errors.industry}</p>}
              </div>

              <Button
                type="submit"
                className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-2 rounded-lg transition-colors"
              >
                Continue to Analysis
              </Button>
            </form>
          </div>
        </Card>

        <p className="text-center text-muted-foreground text-sm mt-6">
          Analyze your business strategy with EFE, IFE, and CPM matrices
        </p>

        <div className="text-center mt-12 pt-8 border-t border-border">
          <p className="text-muted-foreground text-xs">
            Designed by <span className="text-primary font-semibold">Dr. Kamran Hameed</span> &{" "}
            <span className="text-primary font-semibold">Mr. Aly Raza Syed</span>
          </p>
        </div>
      </div>
    </div>
  )
}
