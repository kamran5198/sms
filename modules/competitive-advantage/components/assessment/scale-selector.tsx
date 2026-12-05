"use client"

interface ScaleSelectorProps {
  value?: number
  onChange: (value: number) => void
}

export default function ScaleSelector({ value, onChange }: ScaleSelectorProps) {
  const labels = ["Strongly Disagree", "Disagree", "Neutral", "Agree", "Strongly Agree"]

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((score) => (
          <button
            key={score}
            onClick={() => onChange(score)}
            className={`flex-1 py-3 px-2 rounded-lg font-medium transition-all ${
              value === score
                ? "bg-primary text-white shadow-lg scale-105"
                : "bg-muted text-foreground hover:bg-border"            }`}
          >
            {score}
          </button>
        ))}
      </div>
      {value && (
        <p className="text-sm text-muted-foreground text-center">
          Selected: <span className="font-semibold">{labels[value - 1]}</span>
        </p>
      )}
    </div>
  )
}
