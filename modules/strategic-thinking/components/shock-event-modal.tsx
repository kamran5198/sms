"use client"

import { useEffect, useState } from "react"
import type { ShockEvent } from "@/modules/strategic-thinking/lib/game-context"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { AlertTriangle } from "lucide-react"

interface ShockEventModalProps {
  event: ShockEvent
  onDismiss: () => void
}

export default function ShockEventModal({ event, onDismiss }: ShockEventModalProps) {
  const [isVisible, setIsVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false)
      onDismiss()
    }, 5000)

    return () => clearTimeout(timer)
  }, [onDismiss])

  if (!isVisible) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="bg-slate-900 border-red-500/50 max-w-md w-full p-6 animate-in fade-in zoom-in-95">
        <div className="flex items-start gap-4">
          <AlertTriangle className="w-8 h-8 text-red-500 flex-shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="font-bold text-white text-lg mb-2">{event.title}</h3>
            <p className="text-sm text-slate-300 mb-4">{event.description}</p>

            <div className="space-y-1 text-xs mb-4">
              <div className="flex justify-between">
                <span className="text-slate-400">Profitability:</span>
                <span className={event.impact.profitability > 0 ? "text-green-400" : "text-red-400"}>
                  {event.impact.profitability > 0 ? "+" : ""}
                  {event.impact.profitability}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Innovation:</span>
                <span className={event.impact.innovation > 0 ? "text-blue-400" : "text-red-400"}>
                  {event.impact.innovation > 0 ? "+" : ""}
                  {event.impact.innovation}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Adaptability:</span>
                <span className={event.impact.adaptability > 0 ? "text-purple-400" : "text-red-400"}>
                  {event.impact.adaptability > 0 ? "+" : ""}
                  {event.impact.adaptability}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Stakeholder Satisfaction:</span>
                <span className={event.impact.stakeholderSatisfaction > 0 ? "text-orange-400" : "text-red-400"}>
                  {event.impact.stakeholderSatisfaction > 0 ? "+" : ""}
                  {event.impact.stakeholderSatisfaction}
                </span>
              </div>
            </div>

            <Button onClick={onDismiss} className="w-full bg-red-600 hover:bg-red-700 text-white text-sm">
              Acknowledge
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
