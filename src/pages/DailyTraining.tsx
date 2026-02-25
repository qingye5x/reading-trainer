import { useState, useCallback, useEffect, useRef } from 'react'
import { useTrainingSession } from '../hooks/useTrainingSession'
import { useRouter } from '../hooks/useRouter'
import { SchulteGrid } from '../modules/SchulteGrid'
import { SimilarChars } from '../modules/SimilarChars'
import { WordSpeed } from '../modules/WordSpeed'
import { ReadAloud } from '../modules/ReadAloud'
import { Button } from '../components/ui/Button'
import { getPhaseName } from '../utils/dateUtils'
import type { ModuleId } from '../types'

function ModuleRenderer({
  moduleId,
  onComplete,
}: {
  moduleId: ModuleId
  onComplete: () => void
}) {
  switch (moduleId) {
    case 'M1':
      return <SchulteGrid onComplete={onComplete} />
    case 'M2':
      return <SimilarChars onComplete={onComplete} />
    case 'M3':
      return <WordSpeed onComplete={onComplete} />
    case 'M4':
      return <ReadAloud onComplete={onComplete} />
  }
}

export function DailyTraining() {
  const { navigate } = useRouter()
  const {
    isSessionActive,
    currentModule,
    completedModules,
    totalModules,
    completeCurrentModule,
    startSession,
    endSession,
    phase,
    week,
  } = useTrainingSession()

  const [showSummary, setShowSummary] = useState(false)
  const [roundCount, setRoundCount] = useState(1)
  const sessionStarted = useRef(false)

  useEffect(() => {
    if (!isSessionActive && !sessionStarted.current && !showSummary) {
      sessionStarted.current = true
      startSession()
    }
  }, [isSessionActive, startSession, showSummary])

  const handleAnotherRound = () => {
    setShowSummary(false)
    setRoundCount((c) => c + 1)
    sessionStarted.current = false
  }

  useEffect(() => {
    if (isSessionActive && !currentModule) {
      setShowSummary(true)
    }
  }, [isSessionActive, currentModule])

  const handleModuleComplete = useCallback(() => {
    const nextModule = completeCurrentModule()
    if (nextModule === null) {
      setShowSummary(true)
    }
  }, [completeCurrentModule])

  if (showSummary) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg">
        <div className="animate-celebrate text-6xl mb-6">🎉</div>
        <h2 className="text-2xl font-bold mb-2">
          {roundCount > 1 ? `第 ${roundCount} 轮训练完成！` : '今日训练完成！'}
        </h2>
        <p className="text-text-secondary mb-8 text-center">
          第 {week} 周 · {getPhaseName(phase)}阶段
          <br />
          所有推荐模块已完成
        </p>
        <div className="w-full max-w-xs space-y-3">
          <Button size="lg" fullWidth onClick={handleAnotherRound}>
            再来一轮
          </Button>
          <Button size="lg" variant="secondary" fullWidth onClick={() => navigate('/')}>
            返回首页
          </Button>
        </div>
      </div>
    )
  }

  if (!currentModule) {
    return null
  }

  return (
    <div className="relative">
      <div className="fixed top-0 left-0 right-0 z-30 bg-bg/95 backdrop-blur-sm border-b border-border px-4 py-2">
        <div className="flex items-center justify-between">
          <button
            onClick={() => {
              endSession()
              navigate('/')
            }}
            className="text-text-secondary text-sm"
          >
            退出
          </button>
          <div className="text-xs text-text-secondary">
            每日训练 {completedModules + 1}/{totalModules}
          </div>
          <div className="w-10" />
        </div>
        <div className="h-1.5 bg-gray-200 rounded-full mt-1 overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${(completedModules / Math.max(totalModules, 1)) * 100}%` }}
          />
        </div>
      </div>

      <div className="pt-12">
        <ModuleRenderer
          key={`${currentModule}-${completedModules}`}
          moduleId={currentModule}
          onComplete={handleModuleComplete}
        />
      </div>
    </div>
  )
}
