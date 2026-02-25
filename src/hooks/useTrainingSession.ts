import { useState, useCallback } from 'react'
import type { ModuleId, TrainingPhase } from '../types'
import { getCurrentWeek, getCurrentPhase } from '../utils/dateUtils'
import { useSettingsStore } from '../stores/settingsStore'
import { useTrainingStore } from '../stores/trainingStore'

function getSessionModules(phase: TrainingPhase): { moduleId: ModuleId; rounds: number }[] {
  switch (phase) {
    case 1:
      return [
        { moduleId: 'M1', rounds: 3 },
        { moduleId: 'M2', rounds: 1 },
        { moduleId: 'M3', rounds: 1 },
      ]
    case 2:
      return [
        { moduleId: 'M1', rounds: 1 },
        { moduleId: 'M2', rounds: 1 },
        { moduleId: 'M3', rounds: 2 },
      ]
    case 3:
      return [
        { moduleId: 'M1', rounds: 1 },
        { moduleId: 'M3', rounds: 1 },
        { moduleId: 'M4', rounds: 1 },
      ]
  }
}

export function useTrainingSession() {
  const startDate = useSettingsStore((s) => s.startDate)
  const markFullSession = useTrainingStore((s) => s.markFullSession)
  const [sessionQueue, setSessionQueue] = useState<{ moduleId: ModuleId; rounds: number }[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isSessionActive, setIsSessionActive] = useState(false)
  const [roundsCompleted, setRoundsCompleted] = useState(0)

  const week = getCurrentWeek(startDate)
  const phase = getCurrentPhase(week)

  const startSession = useCallback(() => {
    const modules = getSessionModules(phase)
    setSessionQueue(modules)
    setCurrentIndex(0)
    setRoundsCompleted(0)
    setIsSessionActive(true)
  }, [phase])

  const completeCurrentModule = useCallback(() => {
    const current = sessionQueue[currentIndex]
    if (!current) return null

    const newRounds = roundsCompleted + 1
    if (newRounds >= current.rounds) {
      const nextIndex = currentIndex + 1
      if (nextIndex >= sessionQueue.length) {
        setIsSessionActive(false)
        markFullSession()
        return null
      }
      setCurrentIndex(nextIndex)
      setRoundsCompleted(0)
      return sessionQueue[nextIndex].moduleId
    }

    setRoundsCompleted(newRounds)
    return current.moduleId
  }, [sessionQueue, currentIndex, roundsCompleted, markFullSession])

  const currentModule = isSessionActive ? sessionQueue[currentIndex]?.moduleId ?? null : null
  const totalModules = sessionQueue.reduce((sum, m) => sum + m.rounds, 0)
  const completedModules = sessionQueue
    .slice(0, currentIndex)
    .reduce((sum, m) => sum + m.rounds, 0) + roundsCompleted

  return {
    isSessionActive,
    currentModule,
    currentIndex,
    totalModules,
    completedModules,
    startSession,
    completeCurrentModule,
    endSession: () => setIsSessionActive(false),
    phase,
    week,
  }
}
