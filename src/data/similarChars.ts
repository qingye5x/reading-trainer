import type { SimilarCharGroup } from '../types'

const makeGroup = (id: string, chars: string[]): SimilarCharGroup => ({
  id,
  chars,
  type: 'builtin',
  stats: { totalAttempts: 0, correctAttempts: 0 },
  mastered: false,
  consecutivePerfectRounds: 0,
})

export const builtinSimilarChars: SimilarCharGroup[] = [
  // 基础组（偏旁/笔画差异）
  makeGroup('b001', ['己', '已', '巳']),
  makeGroup('b002', ['未', '末']),
  makeGroup('b003', ['折', '拆']),
  makeGroup('b004', ['土', '士']),
  makeGroup('b005', ['日', '曰']),
  makeGroup('b006', ['天', '夫']),
  makeGroup('b007', ['千', '干', '于']),
  makeGroup('b008', ['人', '入']),
  makeGroup('b009', ['太', '大', '犬']),
  makeGroup('b010', ['王', '玉']),

  // 进阶组（结构相似）
  makeGroup('a001', ['拔', '拨']),
  makeGroup('a002', ['辩', '辨', '辫', '瓣']),
  makeGroup('a003', ['睛', '晴', '精', '清', '情', '请']),
  makeGroup('a004', ['幕', '慕', '暮', '墓']),
  makeGroup('a005', ['峰', '锋', '蜂', '逢', '缝']),
  makeGroup('a006', ['燥', '躁', '噪', '澡']),
  makeGroup('a007', ['仑', '仓']),
  makeGroup('a008', ['伸', '申', '神']),
  makeGroup('a009', ['期', '欺']),
  makeGroup('a010', ['壮', '状']),

  // 英文字母组
  makeGroup('e001', ['b', 'd']),
  makeGroup('e002', ['p', 'q']),
  makeGroup('e003', ['m', 'n']),
  makeGroup('e004', ['f', 't']),
]
