import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { SimilarCharGroup, WordEntry, Article } from '../types'
import { builtinSimilarChars } from '../data/similarChars'
import { builtinWords } from '../data/words'
import { builtinArticles } from '../data/articles'

interface ContentState {
  similarCharGroups: SimilarCharGroup[]
  words: WordEntry[]
  articles: Article[]
  contentInitialized: boolean
}

interface ContentActions {
  initContent: () => void
  addSimilarCharGroup: (chars: string[]) => void
  addWords: (newWords: string[]) => void
  addArticle: (title: string, content: string) => void
  removeCustomArticle: (id: string) => void
  removeCustomWord: (word: string) => void
  removeCustomCharGroup: (id: string) => void
  updateCharGroupStats: (id: string, correct: boolean) => void
  markCharGroupMastered: (id: string) => void
  incrementConsecutivePerfect: (id: string) => void
  resetConsecutivePerfect: (id: string) => void
  resetContent: () => void
}

export const useContentStore = create<ContentState & ContentActions>()(
  persist(
    (set, get) => ({
      similarCharGroups: [],
      words: [],
      articles: [],
      contentInitialized: false,

      initContent: () => {
        if (get().contentInitialized) return
        set({
          similarCharGroups: builtinSimilarChars,
          words: builtinWords,
          articles: builtinArticles,
          contentInitialized: true,
        })
      },

      addSimilarCharGroup: (chars) => {
        const id = `custom_${Date.now()}`
        const group: SimilarCharGroup = {
          id,
          chars,
          type: 'custom',
          stats: { totalAttempts: 0, correctAttempts: 0 },
          mastered: false,
          consecutivePerfectRounds: 0,
        }
        set((s) => ({ similarCharGroups: [...s.similarCharGroups, group] }))
      },

      addWords: (newWords) => {
        const entries: WordEntry[] = newWords.map((w) => ({
          word: w.trim(),
          length: w.trim().length,
          type: 'custom' as const,
        }))
        set((s) => ({ words: [...s.words, ...entries] }))
      },

      addArticle: (title, content) => {
        const article: Article = {
          id: `custom_${Date.now()}`,
          title,
          content,
          charCount: content.replace(/\s/g, '').length,
          type: 'custom',
          difficulty: 99,
        }
        set((s) => ({ articles: [...s.articles, article] }))
      },

      removeCustomArticle: (id) =>
        set((s) => ({
          articles: s.articles.filter((a) => a.id !== id || a.type === 'builtin'),
        })),

      removeCustomWord: (word) =>
        set((s) => ({
          words: s.words.filter((w) => !(w.word === word && w.type === 'custom')),
        })),

      removeCustomCharGroup: (id) =>
        set((s) => ({
          similarCharGroups: s.similarCharGroups.filter(
            (g) => g.id !== id || g.type === 'builtin'
          ),
        })),

      updateCharGroupStats: (id, correct) =>
        set((s) => ({
          similarCharGroups: s.similarCharGroups.map((g) =>
            g.id === id
              ? {
                  ...g,
                  stats: {
                    totalAttempts: g.stats.totalAttempts + 1,
                    correctAttempts: g.stats.correctAttempts + (correct ? 1 : 0),
                  },
                }
              : g
          ),
        })),

      markCharGroupMastered: (id) =>
        set((s) => ({
          similarCharGroups: s.similarCharGroups.map((g) =>
            g.id === id ? { ...g, mastered: true } : g
          ),
        })),

      incrementConsecutivePerfect: (id) =>
        set((s) => ({
          similarCharGroups: s.similarCharGroups.map((g) =>
            g.id === id
              ? { ...g, consecutivePerfectRounds: g.consecutivePerfectRounds + 1 }
              : g
          ),
        })),

      resetConsecutivePerfect: (id) =>
        set((s) => ({
          similarCharGroups: s.similarCharGroups.map((g) =>
            g.id === id ? { ...g, consecutivePerfectRounds: 0 } : g
          ),
        })),

      resetContent: () =>
        set({
          similarCharGroups: [],
          words: [],
          articles: [],
          contentInitialized: false,
        }),
    }),
    { name: 'reading-trainer:content' }
  )
)
