import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Settings, FontSizeSetting } from '../types'

interface SettingsStore extends Settings {
  updateSettings: (partial: Partial<Settings>) => void
  setStartDate: (date: string) => void
  setFontSize: (size: FontSizeSetting) => void
  resetSettings: () => void
}

const defaultSettings: Settings = {
  startDate: '',
  similarCharCount: 15,
  wordSpeedCount: 30,
  targetWPM: 150,
  fontSize: 'standard',
  lineOcclusion: false,
  soundFeedback: true,
  initialized: false,
}

export const useSettingsStore = create<SettingsStore>()(
  persist(
    (set) => ({
      ...defaultSettings,
      updateSettings: (partial) => set(partial),
      setStartDate: (date) => set({ startDate: date, initialized: true }),
      setFontSize: (size) => set({ fontSize: size }),
      resetSettings: () => set(defaultSettings),
    }),
    { name: 'reading-trainer:settings' }
  )
)
