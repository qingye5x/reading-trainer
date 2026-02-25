export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced'

export type TrainingPhase = 1 | 2 | 3

export type ModuleId = 'M1' | 'M2' | 'M3' | 'M4'

export type FontSizeSetting = 'standard' | 'large' | 'xlarge'

export type ArticleStatus = 'not_started' | 'practicing' | 'mastered'

export interface Settings {
  startDate: string
  similarCharCount: number
  wordSpeedCount: number
  targetWPM: number
  fontSize: FontSizeSetting
  lineOcclusion: boolean
  soundFeedback: boolean
  initialized: boolean
}

export interface DailyLogEntry {
  modules: ModuleId[]
  totalDuration: number
  completedFullSession: boolean
}

export interface DailyLog {
  [date: string]: DailyLogEntry
}

export interface StreakData {
  currentStreak: number
  bestStreak: number
  lastTrainingDate: string
  totalTrainingDays: number
}

export interface SimilarCharGroup {
  id: string
  chars: string[]
  type: 'builtin' | 'custom'
  stats: { totalAttempts: number; correctAttempts: number }
  mastered: boolean
  consecutivePerfectRounds: number
}

export interface WordEntry {
  word: string
  length: number
  type: 'builtin' | 'custom'
}

export interface Article {
  id: string
  title: string
  content: string
  charCount: number
  type: 'builtin' | 'custom'
  difficulty: number
}

export interface M1Record {
  date: string
  level: DifficultyLevel
  time: number
  errors: number
}

export interface M2Record {
  date: string
  totalQuestions: number
  correct: number
  avgTime: number
}

export interface M3Record {
  date: string
  totalWords: number
  correct: number
  level: DifficultyLevel
}

export interface M4Record {
  date: string
  articleId: string
  totalChars: number
  duration: number
  wpm: number
  errors: number
  readCount: number
}

export interface ModuleHistory {
  M1: M1Record[]
  M2: M2Record[]
  M3: M3Record[]
  M4: M4Record[]
}

export interface MilestoneData {
  achieved: boolean
  date?: string
}

export interface Milestones {
  first_day: MilestoneData
  streak_3: MilestoneData
  streak_7: MilestoneData
  speed_boost: MilestoneData
  fluent_reader: MilestoneData
  eagle_eye: MilestoneData
  halfway: MilestoneData
  graduation: MilestoneData
}

export type MilestoneKey = keyof Milestones

export interface MilestoneConfig {
  key: MilestoneKey
  icon: string
  title: string
  description: string
}

export interface ArticleReadHistory {
  [articleId: string]: {
    readCount: number
    bestWPM: number
    bestErrors: number
    mastered: boolean
  }
}
