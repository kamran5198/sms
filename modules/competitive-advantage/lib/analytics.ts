// Simple analytics tracking utility
export const trackEvent = (eventName: string, eventData?: Record<string, any>) => {
  if (typeof window !== "undefined") {
    // Track with Vercel Analytics
    if ((window as any).va) {
      ;(window as any).va("event", {
        name: eventName,
        data: eventData,
      })
    }

    // Log to console in development
    if (process.env.NODE_ENV === "development") {
      console.log(`[Analytics] ${eventName}`, eventData)
    }
  }
}

export const trackAssessmentStart = () => {
  trackEvent("assessment_started")
}

export const trackAssessmentComplete = (scores: Record<string, number>) => {
  trackEvent("assessment_completed", {
    totalQuestions: Object.keys(scores).length,
    timestamp: new Date().toISOString(),
  })
}

export const trackResultsViewed = (overallScore: number) => {
  trackEvent("results_viewed", {
    overallScore: Math.round(overallScore),
  })
}

export const trackHelpAccessed = (section: string) => {
  trackEvent("help_accessed", { section })
}

export const trackAssessmentRetaken = () => {
  trackEvent("assessment_retaken")
}
