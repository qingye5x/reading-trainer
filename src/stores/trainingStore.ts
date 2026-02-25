import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  DailyLog,
  DailyLogEntry,
  StreakData,
  ModuleHistory,
  ModuleId,
  M1Record,
  M2Record,
  M3Record,
  M4Record,
  ArticleReadHistory,
} from '../types'
import { getTodayStr, calculateStreak } from '../utils/dateUtils'

interface TrainingState {
  dailyLog: DailyLog
  streak: StreakData
  moduleHistory: ModuleHistory
  articleReadHistory: ArticleReadHistory
  backupReminderShown: boolean
}

interface TrainingActions {
  logModuleCompletion: (moduleId: ModuleId, duration: number) => void
  markFullSession: () => void
  addM1Record: (record: M1Record) => void
  addM2Record: (record: M2Record) => void
  addM3Record: (record: M3Record) => void
  addM4Record: (record: M4Record) => void
  updateArticleReadHistory: (articleId: string, wpm: number, errors: number, targetWPM: number) => void
  setBackupReminderShown: () => void
  resetTraining: () => void
}

const defaultState: TrainingState = {
  dailyLog: {},
  streak: {
    currentStreak: 0,
    bestStreak: 0,
    lastTrainingDate: '',
    totalTrainingDays: 0,
  },
  moduleHistory: { M1: [], M2: [], M3: [], M4: [] },
  articleReadHistory: {},
  backupReminderShown: false,
}

export const useTrainingStore = create<TrainingState & TrainingActions>()(
  persist(
    (set, get) => ({
      ...defaultState,

      logModuleCompletion: (moduleId, duration) => {
        const today = getTodayStr()
        const { dailyLog, streak } = get()

        const existing: DailyLogEntry = dailyLog[today] || {
          modules: [],
          totalDuration: 0,
          completedFullSession: false,
        }

        const updatedEntry: DailyLogEntry = {
          modules: [...existing.modules, moduleId],
          totalDuration: existing.totalDuration + duration,
          completedFullSession: existing.completedFullSession,
        }

        const isNewDay = !dailyLog[today]
        const newStreak = isNewDay
          ? calculateStreak(streak, today)
          : streak

        set({
          dailyLog: { ...dailyLog, [today]: updatedEntry },
          streak: newStreak,
        })
      },

      markFullSession: () => {
        const today = getTodayStr()
        const { dailyLog } = get()
        const existing = dailyLog[today]
        if (existing) {
          set({
            dailyLog: {
              ...dailyLog,
              [today]: { ...existing, completedFullSession: true },
            },
          })
        }
      },

      addM1Record: (record) =>
        set((s) => ({
          moduleHistory: { ...s.moduleHistory, M1: [...s.moduleHistory.M1, record] },
        })),

      addM2Record: (record) =>
        set((s) => ({
          moduleHistory: { ...s.moduleHistory, M2: [...s.moduleHistory.M2, record] },
        })),

      addM3Record: (record) =>
        set((s) => ({
          moduleHistory: { ...s.moduleHistory, M3: [...s.moduleHistory.M3, record] },
        })),

      addM4Record: (record) =>
        set((s) => ({
          moduleHistory: { ...s.moduleHistory, M4: [...s.moduleHistory.M4, record] },
        })),

      updateArticleReadHistory: (articleId, wpm, errors, targetWPM) => {
        const { articleReadHistory } = get()
        const existing = articleReadHistory[articleId] || {
          readCount: 0,
          bestWPM: 0,
          bestErrors: Infinity,
          mastered: false,
        }
        const readCount = existing.readCount + 1
        const bestWPM = Math.max(existing.bestWPM, wpm)
        const bestErrors = Math.min(
          existing.bestErrors === Infinity ? errors : existing.bestErrors,
          errors
        )
        const mastered = wpm >= targetWPM && errors <= 2

        set({
          articleReadHistory: {
            ...articleReadHistory,
            [articleId]: { readCount, bestWPM, bestErrors, mastered },
          },
        })
      },

      setBackupReminderShown: () => set({ backupReminderShown: true }),

      resetTraining: () => set(defaultState),
    }),
    { name: 'reading-trainer:training' }
  )
)
