"use client";

interface ProgressBarProps {
  current: number
  total: number
}

export default function ProgressBar({ current, total }: ProgressBarProps) {
  const percentage = (current / total) * 100

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
        <span>Progress</span>
        <span>
          {current} of {total} answered
        </span>
      </div>
      <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
        <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  )
}
