import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Milestones, MilestoneKey, MilestoneConfig } from '../types'
import { getTodayStr } from '../utils/dateUtils'

interface MilestoneState {
  milestones: Milestones
  pendingCelebration: MilestoneKey | null
}

interface MilestoneActions {
  achieveMilestone: (key: MilestoneKey) => void
  clearCelebration: () => void
  resetMilestones: () => void
}

const defaultMilestones: Milestones = {
  first_day: { achieved: false },
  streak_3: { achieved: false },
  streak_7: { achieved: false },
  speed_boost: { achieved: false },
  fluent_reader: { achieved: false },
  eagle_eye: { achieved: false },
  halfway: { achieved: false },
  graduation: { achieved: false },
}

export const MILESTONE_CONFIGS: MilestoneConfig[] = [
  { key: 'first_day', icon: '🌱', title: '初芽', description: '完成第一天的训练' },
  { key: 'streak_3', icon: '🔥', title: '三连击', description: '连续打卡 3 天' },
  { key: 'streak_7', icon: '⭐', title: '一周之星', description: '连续打卡 7 天' },
  { key: 'speed_boost', icon: '🏃', title: '飞速进步', description: '舒尔特方格用时比首次减少 30%' },
  { key: 'fluent_reader', icon: '📖', title: '流利读者', description: '朗读速度达到 150 字/分钟' },
  { key: 'eagle_eye', icon: '🎯', title: '火眼金睛', description: '形近字连续 3 轮正确率 100%' },
  { key: 'halfway', icon: '💪', title: '半程达人', description: '完成第 6 周训练' },
  { key: 'graduation', icon: '🏆', title: '毕业典礼', description: '完成完整 12 周训练周期' },
]

export const useMilestoneStore = create<MilestoneState & MilestoneActions>()(
  persist(
    (set, get) => ({
      milestones: defaultMilestones,
      pendingCelebration: null,

      achieveMilestone: (key) => {
        const { milestones } = get()
        if (milestones[key].achieved) return
        set({
          milestones: {
            ...milestones,
            [key]: { achieved: true, date: getTodayStr() },
          },
          pendingCelebration: key,
        })
      },

      clearCelebration: () => set({ pendingCelebration: null }),

      resetMilestones: () =>
        set({ milestones: defaultMilestones, pendingCelebration: null }),
    }),
    { name: 'reading-trainer:milestones' }
  )
)
