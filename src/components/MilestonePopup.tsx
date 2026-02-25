import { useMilestoneStore, MILESTONE_CONFIGS } from '../stores/milestoneStore'
import { useSettingsStore } from '../stores/settingsStore'
import { playCelebrateSound } from '../utils/audio'
import { useEffect } from 'react'
import { Button } from './ui/Button'

export function MilestonePopup() {
  const pendingCelebration = useMilestoneStore((s) => s.pendingCelebration)
  const clearCelebration = useMilestoneStore((s) => s.clearCelebration)
  const soundFeedback = useSettingsStore((s) => s.soundFeedback)

  useEffect(() => {
    if (pendingCelebration && soundFeedback) {
      playCelebrateSound()
    }
  }, [pendingCelebration, soundFeedback])

  if (!pendingCelebration) return null

  const config = MILESTONE_CONFIGS.find((m) => m.key === pendingCelebration)
  if (!config) return null

  const messages: Record<string, string> = {
    first_day: '第一步已经迈出来啦！旅程正式开始！',
    streak_3: '连续三天！好习惯正在形成！',
    streak_7: '整整一周不间断，你太棒了！',
    speed_boost: '你的眼睛越来越快了！',
    fluent_reader: '你已经是一个流利的朗读者了！',
    eagle_eye: '这些字再也骗不了你了！',
    halfway: '走到一半了！坚持下去！',
    graduation: '12 周的旅程圆满完成！你太了不起了！',
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/50">
      <div className="bg-bg-card rounded-3xl p-8 text-center max-w-sm w-full animate-celebrate shadow-2xl">
        <div className="text-7xl mb-4">{config.icon}</div>
        <h2 className="text-2xl font-bold text-text mb-2">{config.title}</h2>
        <p className="text-text-secondary mb-6 leading-relaxed">
          {messages[pendingCelebration]}
        </p>
        <Button size="lg" onClick={clearCelebration}>
          太棒了！
        </Button>
      </div>
    </div>
  )
}
