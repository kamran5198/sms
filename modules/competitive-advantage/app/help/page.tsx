"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import FrameworkEducation from "@/modules/competitive-advantage/components/help/framework-education"
import FAQSection from "@/modules/competitive-advantage/components/help/faq-section"
import GlossarySection from "@/modules/competitive-advantage/components/help/glossary-section"

export default function HelpPage() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Help & Education</h1>
              <p className="text-slate-600 dark:text-slate-400 mt-1">Learn about competitive advantage frameworks</p>
            </div>
            <Link href="/sim/competitive-advantage">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">Home</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Introduction */}
        <Card className="mb-12 border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle>Understanding Competitive Advantage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              This simulator assesses your organization's competitive advantage across three complementary strategic
              frameworks. Each framework provides a unique lens for understanding how your company creates and sustains
              competitive advantage in the marketplace.
            </p>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              By evaluating your performance across these frameworks, you gain a comprehensive understanding of your
              strategic position and can identify opportunities for improvement and growth.
            </p>
          </CardContent>
        </Card>

        {/* Framework Education */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Strategic Frameworks</h2>
          <FrameworkEducation />
        </div>

        {/* FAQ Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Frequently Asked Questions</h2>
          <FAQSection />
        </div>

        {/* Glossary Section */}
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Glossary of Terms</h2>
          <GlossarySection />
        </div>

        {/* CTA */}
        <Card className="border-slate-200 dark:border-slate-800 bg-gradient-to-br from-blue-50 to-slate-50 dark:from-blue-950 dark:to-slate-950">
          <CardContent className="pt-6 text-center">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Ready to Assess Your Position?</h3>
            <p className="text-slate-600 dark:text-slate-400 mb-4">
              Use what you've learned to evaluate your organization's competitive advantage.
            </p>
            <Link href="/sim/competitive-advantage/assessment">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">Start Assessment</Button>
            </Link>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
