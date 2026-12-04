"use client"

import { useEffect, useRef } from "react"
import type { Force } from "@/modules/strategic-thinking/lib/game-context"

interface ForceNetworkProps {
  forces: Force[]
  width?: number
  height?: number
}

export default function ForceNetwork({ forces, width = 600, height = 400 }: ForceNetworkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  // Define force relationships and colors
  const forceColors: Record<string, string> = {
    Technological: "#3b82f6",
    Economic: "#10b981",
    Social: "#a855f7",
    Political: "#ef4444",
    Environmental: "#10b981",
  }

  const forceIcons: Record<string, string> = {
    Technological: "⚙️",
    Economic: "💰",
    Social: "👥",
    Political: "⚖️",
    Environmental: "🌍",
  }

  // Define interconnections between forces
  const getConnections = (forceIndex: number): number[] => {
    const connections: Record<number, number[]> = {
      0: [1, 2, 3], // Tech connects to Economic, Social, Political
      1: [0, 2, 4], // Economic connects to Tech, Social, Environmental
      2: [0, 1, 3, 4], // Social connects to all
      3: [0, 2, 4], // Political connects to Tech, Social, Environmental
      4: [1, 2, 3], // Environmental connects to Economic, Social, Political
    }
    return connections[forceIndex] || []
  }

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || forces.length === 0) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Calculate positions in a circle
    const centerX = width / 2
    const centerY = height / 2
    const radius = Math.min(width, height) / 3

    const positions = forces.map((_, i) => {
      const angle = (i / forces.length) * Math.PI * 2 - Math.PI / 2
      return {
        x: centerX + radius * Math.cos(angle),
        y: centerY + radius * Math.sin(angle),
      }
    })

    // Clear canvas
    ctx.fillStyle = "rgba(15, 23, 42, 0.5)"
    ctx.fillRect(0, 0, width, height)

    // Draw connections
    ctx.strokeStyle = "rgba(148, 163, 184, 0.3)"
    ctx.lineWidth = 2
    forces.forEach((_, i) => {
      const connections = getConnections(i)
      connections.forEach((j) => {
        if (j > i && j < positions.length && i < positions.length) {
          const posI = positions[i]
          const posJ = positions[j]
          if (posI && posJ) {
            ctx.beginPath()
            ctx.moveTo(posI.x, posI.y)
            ctx.lineTo(posJ.x, posJ.y)
            ctx.stroke()
          }
        }
      })
    })

    // Draw nodes
    forces.forEach((force, i) => {
      const pos = positions[i]
      if (!pos) return

      const color = forceColors[force.name]

      // Draw circle
      ctx.fillStyle = color
      ctx.globalAlpha = 0.2
      ctx.beginPath()
      ctx.arc(pos.x, pos.y, 40, 0, Math.PI * 2)
      ctx.fill()

      // Draw border
      ctx.globalAlpha = 1
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(pos.x, pos.y, 40, 0, Math.PI * 2)
      ctx.stroke()

      // Draw icon
      ctx.font = "24px Arial"
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "#ffffff"
      ctx.fillText(forceIcons[force.name], pos.x, pos.y)

      // Draw label
      ctx.font = "12px Arial"
      ctx.fillStyle = "#e2e8f0"
      ctx.fillText(force.name, pos.x, pos.y + 55)
    })
  }, [forces, width, height])

  if (forces.length === 0) {
    return (
      <div className="w-full h-96 border border-slate-700 rounded-lg bg-slate-900/50 flex items-center justify-center">
        <p className="text-slate-400">Select forces to visualize their network</p>
      </div>
    )
  }

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      className="w-full border border-slate-700 rounded-lg bg-slate-900/50"
    />
  )
}
