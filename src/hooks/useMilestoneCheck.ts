import { useCallback } from 'react'
import { useMilestoneStore } from '../stores/milestoneStore'
import { useTrainingStore } from '../stores/trainingStore'
import { useSettingsStore } from '../stores/settingsStore'
import { getCurrentWeek } from '../utils/dateUtils'

export function useMilestoneCheck() {
  const achieveMilestone = useMilestoneStore((s) => s.achieveMilestone)
  const milestones = useMilestoneStore((s) => s.milestones)
  const streak = useTrainingStore((s) => s.streak)
  const moduleHistory = useTrainingStore((s) => s.moduleHistory)
  const startDate = useSettingsStore((s) => s.startDate)

  const checkMilestones = useCallback(() => {
    if (!milestones.first_day.achieved && streak.totalTrainingDays >= 1) {
      achieveMilestone('first_day')
    }

    if (!milestones.streak_3.achieved && streak.currentStreak >= 3) {
      achieveMilestone('streak_3')
    }

    if (!milestones.streak_7.achieved && streak.currentStreak >= 7) {
      achieveMilestone('streak_7')
    }

    if (!milestones.speed_boost.achieved && moduleHistory.M1.length >= 2) {
      const firstTime = moduleHistory.M1[0].time
      const latestTime = moduleHistory.M1[moduleHistory.M1.length - 1].time
      if (latestTime <= firstTime * 0.7) {
        achieveMilestone('speed_boost')
      }
    }

    if (!milestones.fluent_reader.achieved && moduleHistory.M4.length > 0) {
      const hasFluentRead = moduleHistory.M4.some((r) => r.wpm >= 150)
      if (hasFluentRead) achieveMilestone('fluent_reader')
    }

    if (!milestones.eagle_eye.achieved && moduleHistory.M2.length >= 3) {
      const lastThree = moduleHistory.M2.slice(-3)
      const allPerfect = lastThree.every((r) => r.correct === r.totalQuestions)
      if (allPerfect) achieveMilestone('eagle_eye')
    }

    const week = getCurrentWeek(startDate)
    if (!milestones.halfway.achieved && week >= 6) {
      achieveMilestone('halfway')
    }

    if (!milestones.graduation.achieved && week >= 12) {
      achieveMilestone('graduation')
    }
  }, [achieveMilestone, milestones, streak, moduleHistory, startDate])

  return { checkMilestones }
}
