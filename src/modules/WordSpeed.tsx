import { useState, useEffect, useCallback, useRef } from 'react'
import type { DifficultyLevel } from '../types'
import { useContentStore } from '../stores/contentStore'
import { useTrainingStore } from '../stores/trainingStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useMilestoneCheck } from '../hooks/useMilestoneCheck'
import { getCurrentWeek } from '../utils/dateUtils'
import { ResultScreen } from '../components/ResultScreen'
import { Button } from '../components/ui/Button'

interface WordSpeedProps {
  onComplete?: () => void
}

function getFlashDuration(level: DifficultyLevel): number {
  return level === 'beginner' ? 1500 : level === 'intermediate' ? 1000 : 500
}

function getWordLengths(level: DifficultyLevel): number[] {
  return level === 'beginner' ? [2] : level === 'intermediate' ? [3, 4] : [4]
}

function getRecommendedLevel(week: number): DifficultyLevel {
  if (week <= 4) return 'beginner'
  if (week <= 8) return 'intermediate'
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

export function WordSpeed({ onComplete }: WordSpeedProps) {
  const words = useContentStore((s) => s.words)
  const startDate = useSettingsStore((s) => s.startDate)
  const wordSpeedCount = useSettingsStore((s) => s.wordSpeedCount)
  const addM3Record = useTrainingStore((s) => s.addM3Record)
  const logModuleCompletion = useTrainingStore((s) => s.logModuleCompletion)
  const moduleHistory = useTrainingStore((s) => s.moduleHistory)
  const { checkMilestones } = useMilestoneCheck()

  const week = getCurrentWeek(startDate)
  const [level, setLevel] = useState<DifficultyLevel>(getRecommendedLevel(week))
  const [phase, setPhase] = useState<'ready' | 'flash' | 'judge' | 'done'>('ready')
  const [wordList, setWordList] = useState<string[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [currentWord, setCurrentWord] = useState('')
  const [startTime, setStartTime] = useState(0)
  const timerRef = useRef<number>(0)

  const flashDuration = getFlashDuration(level)

  const startTraining = useCallback(() => {
    const lengths = getWordLengths(level)
    const filtered = words.filter((w) => lengths.includes(w.length))
    const selected = shuffle(filtered).slice(0, wordSpeedCount).map((w) => w.word)
    setWordList(selected)
    setCurrentIndex(0)
    setCorrectCount(0)
    setStartTime(Date.now())
    showNextWord(selected, 0)
  }, [level, words, wordSpeedCount])

  const showNextWord = (list: string[], index: number) => {
    if (index >= list.length) {
      setPhase('done')
      return
    }
    setCurrentWord(list[index])
    setPhase('flash')
    timerRef.current = window.setTimeout(() => {
      setPhase('judge')
    }, flashDuration)
  }

  const handleJudge = (correct: boolean) => {
    if (correct) setCorrectCount((c) => c + 1)
    const nextIndex = currentIndex + 1
    setCurrentIndex(nextIndex)
    if (nextIndex >= wordList.length) {
      const finalCorrect = correctCount + (correct ? 1 : 0)
      const duration = (Date.now() - startTime) / 1000
      addM3Record({
        date: new Date().toISOString(),
        totalWords: wordList.length,
        correct: finalCorrect,
        level,
      })
      logModuleCompletion('M3', duration)
      checkMilestones()
      setPhase('done')
    } else {
      showNextWord(wordList, nextIndex)
    }
  }

  useEffect(() => {
    return () => clearTimeout(timerRef.current)
  }, [])

  if (phase === 'done') {
    const total = wordList.length
    const accuracy = total > 0 ? Math.round((correctCount / total) * 100) : 0
    const levelLabel = level === 'beginner' ? '初级' : level === 'intermediate' ? '中级' : '高级'
    const lastRecord = moduleHistory.M3.length >= 2
      ? moduleHistory.M3[moduleHistory.M3.length - 2]
      : null
    const lastAccuracy = lastRecord
      ? Math.round((lastRecord.correct / lastRecord.totalWords) * 100)
      : null
    const comparison = lastAccuracy !== null
      ? accuracy > lastAccuracy
        ? `正确率提升了 ${accuracy - lastAccuracy}%！`
        : accuracy === lastAccuracy
        ? '和上次一样稳定！'
        : '继续加油，下次会更好！'
      : '这是你的第一次记录，期待下次的进步！'

    return (
      <ResultScreen
        title="词语速读 · 完成！"
        mainValue={`${correctCount}/${total}`}
        mainLabel="读对数量"
        stats={[
          { label: '正确率', value: `${accuracy}%` },
          { label: '闪现速度', value: `${levelLabel} ${flashDuration / 1000}s` },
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
        <h2 className="text-2xl font-bold mb-4">词语速读</h2>
        <p className="text-text-secondary mb-6 text-center text-sm">
          词语快速闪现后，大声读出看到的词语
        </p>

        <div className="flex gap-2 mb-8">
          {(['beginner', 'intermediate', 'advanced'] as DifficultyLevel[]).map((lvl) => {
            const labels = { beginner: '初级 1.5s', intermediate: '中级 1.0s', advanced: '高级 0.5s' }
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

        <Button size="lg" onClick={startTraining}>
          开始训练
        </Button>
      </div>
    )
  }

  if (phase === 'flash') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg">
        <div className="text-xs text-text-secondary mb-8">
          {currentIndex + 1} / {wordList.length}
        </div>
        <div className="animate-pop-in">
          <span className="text-5xl font-bold text-text">{currentWord}</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg">
      <div className="text-xs text-text-secondary mb-8">
        {currentIndex + 1} / {wordList.length}
      </div>
      <p className="text-text-secondary mb-8 text-lg">刚才的词语读对了吗？</p>
      <div className="flex gap-4">
        <Button size="lg" onClick={() => handleJudge(true)}>
          读对了 ✓
        </Button>
        <Button size="lg" variant="secondary" onClick={() => handleJudge(false)}>
          没读对 ✗
        </Button>
      </div>
    </div>
  )
}
