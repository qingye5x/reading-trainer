import { useState, useEffect, useCallback, useRef } from 'react'
import type { DifficultyLevel } from '../types'
import { useTrainingStore } from '../stores/trainingStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useMilestoneCheck } from '../hooks/useMilestoneCheck'
import { playCorrectSound, playErrorSound } from '../utils/audio'
import { getCurrentWeek } from '../utils/dateUtils'
import { ResultScreen } from '../components/ResultScreen'
import { Button } from '../components/ui/Button'

interface SchulteGridProps {
  onComplete?: () => void
}

function getGridSize(level: DifficultyLevel): number {
  return level === 'beginner' ? 3 : level === 'intermediate' ? 4 : 5
}

function getGridPx(level: DifficultyLevel, isPhone: boolean): number {
  if (isPhone) return 0
  return level === 'advanced' ? 300 : level === 'intermediate' ? 280 : 240
}

function getRecommendedLevel(week: number): DifficultyLevel {
  if (week <= 2) return 'beginner'
  if (week <= 6) return 'intermediate'
  return 'advanced'
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function SchulteGrid({ onComplete }: SchulteGridProps) {
  const startDate = useSettingsStore((s) => s.startDate)
  const soundFeedback = useSettingsStore((s) => s.soundFeedback)
  const addM1Record = useTrainingStore((s) => s.addM1Record)
  const logModuleCompletion = useTrainingStore((s) => s.logModuleCompletion)
  const moduleHistory = useTrainingStore((s) => s.moduleHistory)
  const { checkMilestones } = useMilestoneCheck()

  const week = getCurrentWeek(startDate)
  const isPhone = window.innerWidth < 768

  const [level, setLevel] = useState<DifficultyLevel>(() => {
    const rec = getRecommendedLevel(week)
    if (isPhone && rec === 'advanced') return 'intermediate'
    return rec
  })

  const [phase, setPhase] = useState<'ready' | 'playing' | 'done'>('ready')
  const [numbers, setNumbers] = useState<number[]>([])
  const [nextTarget, setNextTarget] = useState(1)
  const [clickedSet, setClickedSet] = useState<Set<number>>(new Set())
  const [errors, setErrors] = useState(0)
  const [shakingCell, setShakingCell] = useState<number | null>(null)
  const [startTime, setStartTime] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const timerRef = useRef<number>(0)

  const gridSize = getGridSize(level)
  const totalNumbers = gridSize * gridSize
  const gridPx = getGridPx(level, isPhone)

  const startGame = useCallback(() => {
    const nums = shuffle(Array.from({ length: totalNumbers }, (_, i) => i + 1))
    setNumbers(nums)
    setNextTarget(1)
    setClickedSet(new Set())
    setErrors(0)
    setShakingCell(null)
    setPhase('playing')
    setStartTime(Date.now())
    setElapsedTime(0)
  }, [totalNumbers])

  useEffect(() => {
    if (phase !== 'playing') return
    timerRef.current = window.setInterval(() => {
      setElapsedTime((Date.now() - startTime) / 1000)
    }, 100)
    return () => clearInterval(timerRef.current)
  }, [phase, startTime])

  const handleCellClick = (num: number) => {
    if (phase !== 'playing' || clickedSet.has(num)) return

    if (num === nextTarget) {
      if (soundFeedback) playCorrectSound()
      const newSet = new Set(clickedSet)
      newSet.add(num)
      setClickedSet(newSet)

      if (num === totalNumbers) {
        clearInterval(timerRef.current)
        const finalTime = parseFloat(((Date.now() - startTime) / 1000).toFixed(1))
        setElapsedTime(finalTime)
        setPhase('done')

        const record = {
          date: new Date().toISOString(),
          level,
          time: finalTime,
          errors,
        }
        addM1Record(record)
        logModuleCompletion('M1', finalTime)
        checkMilestones()
      } else {
        setNextTarget(num + 1)
      }
    } else {
      if (soundFeedback) playErrorSound()
      setErrors((e) => e + 1)
      setShakingCell(num)
      setTimeout(() => setShakingCell(null), 400)
    }
  }

  if (phase === 'done') {
    const lastRecord = moduleHistory.M1.length >= 2
      ? moduleHistory.M1[moduleHistory.M1.length - 2]
      : null
    const comparison = lastRecord
      ? elapsedTime < lastRecord.time
        ? `比上次快了 ${(lastRecord.time - elapsedTime).toFixed(1)} 秒！`
        : elapsedTime > lastRecord.time
        ? `比上次慢了 ${(elapsedTime - lastRecord.time).toFixed(1)} 秒，继续加油！`
        : '和上次一样快！'
      : '这是你的第一次记录，期待下次的进步！'

    return (
      <ResultScreen
        title="舒尔特方格 · 完成！"
        mainValue={`${elapsedTime.toFixed(1)}s`}
        mainLabel="完成用时"
        stats={[
          { label: '错误次数', value: `${errors} 次` },
          { label: '难度等级', value: level === 'beginner' ? '初级 3×3' : level === 'intermediate' ? '中级 4×4' : '高级 5×5' },
        ]}
        comparison={comparison}
        onNext={onComplete || (() => setPhase('ready'))}
        nextLabel={onComplete ? '继续训练' : '再来一次'}
      />
    )
  }

  if (phase === 'ready') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg">
        <h2 className="text-2xl font-bold mb-6">舒尔特方格</h2>
        <p className="text-text-secondary mb-6 text-center text-sm">
          按 1, 2, 3 ... 的顺序依次点击数字
        </p>

        <div className="flex gap-2 mb-8">
          {(['beginner', 'intermediate', 'advanced'] as DifficultyLevel[]).map((lvl) => {
            if (isPhone && lvl === 'advanced') return null
            const labels = { beginner: '初级 3×3', intermediate: '中级 4×4', advanced: '高级 5×5' }
            return (
              <Button
                key={lvl}
                variant={level === lvl ? 'primary' : 'secondary'}
                size="sm"
                onClick={() => setLevel(lvl)}
              >
                {labels[lvl]}
              </Button>
            )
          })}
        </div>

        {isPhone && (
          <p className="text-xs text-warning mb-4">建议使用平板获得更好体验</p>
        )}

        <Button size="lg" onClick={startGame}>
          开始
        </Button>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-bg">
      <div className="mb-4 flex items-center gap-4 text-sm">
        <span className="text-text-secondary">
          找: <span className="text-primary font-bold text-xl">{nextTarget}</span>
        </span>
        <span className="text-text-secondary">{elapsedTime.toFixed(1)}s</span>
        <span className="text-text-secondary">错误: {errors}</span>
      </div>

      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          width: isPhone ? '85vw' : `${gridPx}px`,
          height: isPhone ? '85vw' : `${gridPx}px`,
          maxWidth: isPhone ? '400px' : undefined,
          maxHeight: isPhone ? '400px' : undefined,
        }}
      >
        {numbers.map((num, i) => {
          const isClicked = clickedSet.has(num)
          const isShaking = shakingCell === num
          return (
            <button
              key={i}
              onClick={() => handleCellClick(num)}
              disabled={isClicked}
              className={`
                flex items-center justify-center rounded-lg font-bold text-2xl transition-all duration-200
                ${isClicked
                  ? 'bg-success-light text-success border-2 border-success/30'
                  : 'bg-bg-card text-text border-2 border-border shadow-sm active:scale-95'
                }
                ${isShaking ? 'animate-shake' : ''}
              `}
              style={{ fontSize: Math.max(24, isPhone ? 20 : 28) }}
            >
              {num}
            </button>
          )
        })}
      </div>
    </div>
  )
}
