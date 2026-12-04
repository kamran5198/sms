"use client"

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import type { FrameworkAnalysis } from "@/modules/competitive-advantage/lib/calculations"

interface ScoreChartProps {
  frameworks: FrameworkAnalysis[]
}

export default function ScoreChart({ frameworks }: ScoreChartProps) {
  const data = frameworks.map((f) => ({
    name: f.framework,
    Score: f.percentage,
    "Max Score": 100,
  }))

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.1} />
        <XAxis dataKey="name" stroke="currentColor" opacity={0.5} />
        <YAxis stroke="currentColor" opacity={0.5} />
        <Tooltip
          contentStyle={{
            backgroundColor: "var(--background)",
            border: "1px solid var(--border)",
            borderRadius: "8px",
          }}
          formatter={(value) => `${(value as number).toFixed(1)}%`}
        />
        <Legend />
        <Bar dataKey="Score" fill="var(--chart-1)" radius={[8, 8, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  )
}
