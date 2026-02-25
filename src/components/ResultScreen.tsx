import { getRandomEncouragement } from '../data/encouragements'
import { Button } from './ui/Button'

interface ResultScreenProps {
  title: string
  mainValue: string
  mainLabel: string
  stats: { label: string; value: string }[]
  comparison?: string
  onNext: () => void
  nextLabel?: string
}

export function ResultScreen({
  title,
  mainValue,
  mainLabel,
  stats,
  comparison,
  onNext,
  nextLabel = '继续',
}: ResultScreenProps) {
  const encouragement = getRandomEncouragement()

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg">
      <div className="animate-pop-in text-center max-w-sm w-full">
        <h2 className="text-xl font-bold text-text mb-6">{title}</h2>

        <div className="bg-bg-card rounded-3xl shadow-md p-8 mb-6">
          <div className="text-5xl font-bold text-primary mb-2">{mainValue}</div>
          <div className="text-text-secondary text-sm">{mainLabel}</div>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          {stats.map((stat) => (
            <div key={stat.label} className="bg-bg-card rounded-xl p-3 shadow-sm border border-border">
              <div className="text-lg font-bold text-text">{stat.value}</div>
              <div className="text-xs text-text-secondary">{stat.label}</div>
            </div>
          ))}
        </div>

        {comparison && (
          <div className="text-sm text-accent font-medium mb-4 animate-fade-in">
            {comparison}
          </div>
        )}

        <div className="text-primary font-medium mb-8 text-sm italic">
          "{encouragement}"
        </div>

        <Button size="lg" fullWidth onClick={onNext}>
          {nextLabel}
        </Button>
      </div>
    </div>
  )
}
