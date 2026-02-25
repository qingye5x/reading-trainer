interface ProgressBarProps {
  week: number
  phaseName: string
}

export function ProgressBar({ week, phaseName }: ProgressBarProps) {
  const progress = Math.min((week / 12) * 100, 100)

  return (
    <div className="bg-bg-card rounded-2xl p-4 shadow-sm border border-border">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-bold text-text">
          第 {week} 周 / 共 12 周
        </span>
        <span className="text-xs text-primary font-medium px-2 py-0.5 bg-primary/10 rounded-full">
          {phaseName}
        </span>
      </div>
      <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary-light to-primary rounded-full transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
