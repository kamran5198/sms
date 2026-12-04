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
                ? "bg-blue-600 text-white shadow-lg scale-105"
                : "bg-slate-200 dark:bg-slate-800 text-slate-900 dark:text-white hover:bg-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            {score}
          </button>
        ))}
      </div>
      {value && (
        <p className="text-sm text-slate-600 dark:text-slate-400 text-center">
          Selected: <span className="font-semibold">{labels[value - 1]}</span>
        </p>
      )}
    </div>
  )
}
