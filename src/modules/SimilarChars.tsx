import { useState, useEffect, useCallback, useRef } from 'react'
import { useContentStore } from '../stores/contentStore'
import { useTrainingStore } from '../stores/trainingStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useMilestoneCheck } from '../hooks/useMilestoneCheck'
import { playCorrectSound, playErrorSound } from '../utils/audio'
import { ResultScreen } from '../components/ResultScreen'
import { Button } from '../components/ui/Button'
import type { SimilarCharGroup } from '../types'

interface SimilarCharsProps {
  onComplete?: () => void
}

function shuffle<T>(arr: T[]): T[] {
  const result = [...arr]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

interface Question {
  group: SimilarCharGroup
  target: string
  options: string[]
}

function generateQuestions(
  groups: SimilarCharGroup[],
  count: number
): Question[] {
  const available = groups.filter((g) => !g.mastered && g.chars.length >= 2)
  if (available.length === 0) return []

  const questions: Question[] = []
  for (let i = 0; i < count; i++) {
    const group = available[Math.floor(Math.random() * available.length)]
    const target = group.chars[Math.floor(Math.random() * group.chars.length)]
    let options: string[]
    if (group.chars.length >= 4) {
      const others = shuffle(group.chars.filter((c) => c !== target)).slice(0, 3)
      options = shuffle([target, ...others])
    } else {
      options = shuffle([...group.chars])
      while (options.length < 4) {
        const filler = available[Math.floor(Math.random() * available.length)]
        const fillerChar = filler.chars[Math.floor(Math.random() * filler.chars.length)]
        if (!options.includes(fillerChar)) {
          options.push(fillerChar)
        }
      }
      options = shuffle(options.slice(0, 4))
    }
    if (!options.includes(target)) {
      options[0] = target
      options = shuffle(options)
    }
    questions.push({ group, target, options })
  }
  return questions
}

export function SimilarChars({ onComplete }: SimilarCharsProps) {
  const similarCharGroups = useContentStore((s) => s.similarCharGroups)
  const updateCharGroupStats = useContentStore((s) => s.updateCharGroupStats)
  const soundFeedback = useSettingsStore((s) => s.soundFeedback)
  const similarCharCount = useSettingsStore((s) => s.similarCharCount)
  const addM2Record = useTrainingStore((s) => s.addM2Record)
  const logModuleCompletion = useTrainingStore((s) => s.logModuleCompletion)
  const moduleHistory = useTrainingStore((s) => s.moduleHistory)
  const { checkMilestones } = useMilestoneCheck()

  const [phase, setPhase] = useState<'ready' | 'playing' | 'feedback' | 'done'>('ready')
  const [questions, setQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [correctCount, setCorrectCount] = useState(0)
  const [selectedOption, setSelectedOption] = useState<string | null>(null)
  const [isCorrect, setIsCorrect] = useState(false)
  const [startTime, setStartTime] = useState(0)
  const [questionStartTime, setQuestionStartTime] = useState(0)
  const [totalQuestionTime, setTotalQuestionTime] = useState(0)
  const retryQueue = useRef<Question[]>([])
  const retryCount = useRef<Map<string, number>>(new Map())

  const startTraining = useCallback(() => {
    const qs = generateQuestions(similarCharGroups, similarCharCount)
    setQuestions(qs)
    setCurrentIndex(0)
    setCorrectCount(0)
    setSelectedOption(null)
    setTotalQuestionTime(0)
    retryQueue.current = []
    retryCount.current = new Map()
    setPhase('playing')
    setStartTime(Date.now())
    setQuestionStartTime(Date.now())
  }, [similarCharGroups, similarCharCount])

  const handleSelect = (option: string) => {
    if (phase !== 'playing' || selectedOption !== null) return

    const currentQ = questions[currentIndex]
    if (!currentQ) return

    const correct = option === currentQ.target
    setSelectedOption(option)
    setIsCorrect(correct)
    setPhase('feedback')

    const qTime = (Date.now() - questionStartTime) / 1000
    setTotalQuestionTime((t) => t + qTime)

    updateCharGroupStats(currentQ.group.id, correct)

    if (correct) {
      if (soundFeedback) playCorrectSound()
      setCorrectCount((c) => c + 1)
    } else {
      if (soundFeedback) playErrorSound()
      const groupId = currentQ.group.id
      const currentRetries = retryCount.current.get(groupId) || 0
      if (currentRetries < 2) {
        retryCount.current.set(groupId, currentRetries + 1)
        retryQueue.current.push(currentQ)
      }
    }

    const delay = correct ? 1000 : 3000
    setTimeout(() => {
      const nextIndex = currentIndex + 1
      if (nextIndex >= questions.length) {
        if (retryQueue.current.length > 0) {
          const retries = [...retryQueue.current]
          retryQueue.current = []
          setQuestions((prev) => [...prev, ...retries])
        }
      }

      if (nextIndex >= questions.length && retryQueue.current.length === 0) {
        const finalTime = (Date.now() - startTime) / 1000
        const totalQs = questions.length
        const avgTime = totalQuestionTime / totalQs

        addM2Record({
          date: new Date().toISOString(),
          totalQuestions: totalQs,
          correct: correctCount + (correct ? 1 : 0),
          avgTime: parseFloat(avgTime.toFixed(1)),
        })
        logModuleCompletion('M2', finalTime)
        checkMilestones()
        setPhase('done')
      } else {
        setCurrentIndex(nextIndex < questions.length ? nextIndex : questions.length)
        setSelectedOption(null)
        setPhase('playing')
        setQuestionStartTime(Date.now())
      }
    }, delay)
  }

  useEffect(() => {
    if (phase === 'playing' && currentIndex >= questions.length && questions.length > 0) {
      if (retryQueue.current.length > 0) {
        const retries = [...retryQueue.current]
        retryQueue.current = []
        setQuestions((prev) => [...prev, ...retries])
      } else {
        const finalTime = (Date.now() - startTime) / 1000
        const totalQs = questions.length
        const avgTime = totalQs > 0 ? totalQuestionTime / totalQs : 0

        addM2Record({
          date: new Date().toISOString(),
          totalQuestions: totalQs,
          correct: correctCount,
          avgTime: parseFloat(avgTime.toFixed(1)),
        })
        logModuleCompletion('M2', finalTime)
        checkMilestones()
        setPhase('done')
      }
    }
  }, [currentIndex, questions.length, phase, startTime, totalQuestionTime, correctCount, addM2Record, logModuleCompletion, checkMilestones])

  if (phase === 'done') {
    const totalQs = questions.length
    const accuracy = totalQs > 0 ? Math.round((correctCount / totalQs) * 100) : 0
    const lastRecord = moduleHistory.M2.length >= 2
      ? moduleHistory.M2[moduleHistory.M2.length - 2]
      : null
    const lastAccuracy = lastRecord
      ? Math.round((lastRecord.correct / lastRecord.totalQuestions) * 100)
      : null
    const comparison = lastAccuracy !== null
      ? accuracy > lastAccuracy
        ? `正确率提升了 ${accuracy - lastAccuracy}%！`
        : accuracy === lastAccuracy
        ? '和上次正确率一样，稳定发挥！'
        : `加油，下次一定更好！`
      : '这是你的第一次记录，期待下次的进步！'

    return (
      <ResultScreen
        title="形近字辨析 · 完成！"
        mainValue={`${accuracy}%`}
        mainLabel="正确率"
        stats={[
          { label: '正确数', value: `${correctCount} / ${totalQs}` },
          { label: '平均用时', value: `${(totalQuestionTime / Math.max(totalQs, 1)).toFixed(1)}s` },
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
        <h2 className="text-2xl font-bold mb-4">形近字辨析</h2>
        <p className="text-text-secondary mb-8 text-center text-sm">
          找出和上面一样的字
        </p>
        <Button size="lg" onClick={startTraining}>
          开始训练
        </Button>
      </div>
    )
  }

  const currentQ = questions[currentIndex]
  if (!currentQ) return null

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg">
      <div className="text-xs text-text-secondary mb-4">
        {currentIndex + 1} / {questions.length}
      </div>

      <div className="bg-bg-card rounded-2xl shadow-md p-8 mb-8 min-w-[120px] text-center">
        <span className="text-5xl font-bold text-text">{currentQ.target}</span>
      </div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-xs">
        {currentQ.options.map((option) => {
          let bgClass = 'bg-bg-card border-2 border-border'
          if (selectedOption !== null) {
            if (option === currentQ.target) {
              bgClass = 'bg-success-light border-2 border-success'
            } else if (option === selectedOption && !isCorrect) {
              bgClass = 'bg-danger-light border-2 border-danger'
            }
          }

          return (
            <button
              key={option}
              onClick={() => handleSelect(option)}
              disabled={selectedOption !== null}
              className={`${bgClass} rounded-2xl p-6 text-center transition-all shadow-sm active:scale-95`}
            >
              <span className="text-4xl font-bold">{option}</span>
            </button>
          )
        })}
      </div>

      {selectedOption && !isCorrect && (
        <div className="mt-6 text-sm text-danger animate-fade-in text-center">
          正确答案是 <span className="font-bold text-lg">{currentQ.target}</span>
        </div>
      )}
    </div>
  )
}
