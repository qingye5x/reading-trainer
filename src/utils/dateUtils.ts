import type { StreakData, TrainingPhase } from '../types'

export function getTodayStr(): string {
  return new Date().toISOString().slice(0, 10)
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

export function daysBetween(a: string, b: string): number {
  const da = new Date(a)
  const db = new Date(b)
  return Math.floor((db.getTime() - da.getTime()) / 86400000)
}

export function getCurrentWeek(startDate: string): number {
  if (!startDate) return 1
  const days = daysBetween(startDate, getTodayStr())
  return Math.min(Math.max(Math.floor(days / 7) + 1, 1), 12)
}

export function getCurrentPhase(week: number): TrainingPhase {
  if (week <= 4) return 1
  if (week <= 8) return 2
  return 3
}

export function getPhaseName(phase: TrainingPhase): string {
  const names: Record<TrainingPhase, string> = {
    1: '打基础',
    2: '加速度',
    3: '冲流利',
  }
  return names[phase]
}

export function calculateStreak(
  currentStreak: StreakData,
  today: string
): StreakData {
  const { lastTrainingDate, bestStreak, totalTrainingDays } = currentStreak
  if (lastTrainingDate === today) return currentStreak

  let newCurrentStreak: number
  if (!lastTrainingDate) {
    newCurrentStreak = 1
  } else {
    const gap = daysBetween(lastTrainingDate, today)
    newCurrentStreak = gap === 1 ? currentStreak.currentStreak + 1 : 1
  }

  return {
    currentStreak: newCurrentStreak,
    bestStreak: Math.max(bestStreak, newCurrentStreak),
    lastTrainingDate: today,
    totalTrainingDays: totalTrainingDays + 1,
  }
}

export function getMonthDays(year: number, month: number): { date: string; day: number; isCurrentMonth: boolean }[] {
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const startWeekday = firstDay.getDay()
  const totalDays = lastDay.getDate()

  const days: { date: string; day: number; isCurrentMonth: boolean }[] = []

  const prevMonthLast = new Date(year, month, 0).getDate()
  for (let i = startWeekday - 1; i >= 0; i--) {
    const d = prevMonthLast - i
    const prevMonth = month === 0 ? 11 : month - 1
    const prevYear = month === 0 ? year - 1 : year
    const dateStr = `${prevYear}-${String(prevMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({ date: dateStr, day: d, isCurrentMonth: false })
  }

  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({ date: dateStr, day: d, isCurrentMonth: true })
  }

  const remaining = 42 - days.length
  for (let d = 1; d <= remaining; d++) {
    const nextMonth = month === 11 ? 0 : month + 1
    const nextYear = month === 11 ? year + 1 : year
    const dateStr = `${nextYear}-${String(nextMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`
    days.push({ date: dateStr, day: d, isCurrentMonth: false })
  }

  return days
}
