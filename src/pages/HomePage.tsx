import { useState } from 'react'
import { useSettingsStore } from '../stores/settingsStore'
import { useTrainingStore } from '../stores/trainingStore'
import { useRouter } from '../hooks/useRouter'
import { useTrainingSession } from '../hooks/useTrainingSession'
import { getCurrentWeek, getCurrentPhase, getPhaseName, getTodayStr } from '../utils/dateUtils'
import { ProgressBar } from '../components/ProgressBar'
import { Calendar } from '../components/Calendar'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'

const moduleCards = [
  { id: 'M1', name: '舒尔特方格', icon: '🔢', desc: '眼球追踪训练', path: '/module/m1' },
  { id: 'M2', name: '形近字辨析', icon: '🔍', desc: '文字解码训练', path: '/module/m2' },
  { id: 'M3', name: '词语速读', icon: '⚡', desc: '阅读速度训练', path: '/module/m3' },
  { id: 'M4', name: '朗读计时', icon: '📖', desc: '流利度训练', path: '/module/m4' },
]

export function HomePage() {
  const startDate = useSettingsStore((s) => s.startDate)
  const updateSettings = useSettingsStore((s) => s.updateSettings)
  const streak = useTrainingStore((s) => s.streak)
  const { navigate } = useRouter()
  const { startSession } = useTrainingSession()
  const [showCycleComplete, setShowCycleComplete] = useState(false)

  const week = getCurrentWeek(startDate)
  const isCompleted = week >= 12
  const currentPhase = getCurrentPhase(week)
  const phaseName = isCompleted
    ? '已完成 12 周训练！'
    : `第${currentPhase}阶段：${getPhaseName(currentPhase)}`

  const handleStartDaily = () => {
    if (isCompleted) {
      setShowCycleComplete(true)
      return
    }
    startSession()
    navigate('/daily-training')
  }

  const handleNewCycle = () => {
    updateSettings({ startDate: getTodayStr() })
    setShowCycleComplete(false)
  }

  const handleFreeMode = () => {
    setShowCycleComplete(false)
  }

  return (
    <div className="pb-20">
      <div className="p-4 space-y-4">
        <ProgressBar week={Math.min(week, 12)} phaseName={phaseName} />

        {isCompleted ? (
          <div className="bg-gradient-to-r from-primary/10 to-gold/10 rounded-2xl p-4 text-center border border-primary/20">
            <div className="text-3xl mb-2">🏆</div>
            <p className="font-bold text-text mb-1">恭喜完成 12 周训练！</p>
            <p className="text-xs text-text-secondary mb-3">你可以开启新一轮或自由选择模块</p>
            <div className="flex gap-2">
              <Button size="sm" fullWidth onClick={handleNewCycle}>
                新一轮训练
              </Button>
              <Button size="sm" variant="secondary" fullWidth onClick={() => navigate('/module/m1')}>
                自由模式
              </Button>
            </div>
          </div>
        ) : (
          <Button size="lg" fullWidth onClick={handleStartDaily} className="py-5">
            开始今天的训练
          </Button>
        )}

        <div className="grid grid-cols-2 gap-3">
          {moduleCards.map((m) => (
            <Card key={m.id} onClick={() => navigate(m.path)} className="text-center">
              <div className="text-3xl mb-1">{m.icon}</div>
              <div className="font-bold text-sm text-text">{m.name}</div>
              <div className="text-xs text-text-secondary">{m.desc}</div>
            </Card>
          ))}
        </div>

        <Calendar />

        <div className="grid grid-cols-2 gap-3">
          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{streak.currentStreak}</div>
              <div className="text-xs text-text-secondary">连续打卡天数</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-text">{streak.totalTrainingDays}</div>
              <div className="text-xs text-text-secondary">累计训练天数</div>
            </div>
          </Card>
        </div>
      </div>

      <Modal
        open={showCycleComplete}
        onClose={() => setShowCycleComplete(false)}
        title="12 周训练已完成！"
      >
        <div className="text-center mb-4">
          <div className="text-5xl mb-3">🎓</div>
          <p className="text-text-secondary text-sm">
            12 周的旅程圆满完成！你太了不起了！
          </p>
        </div>
        <div className="space-y-3">
          <Button fullWidth onClick={handleNewCycle}>
            开启新一轮训练
          </Button>
          <Button variant="secondary" fullWidth onClick={handleFreeMode}>
            进入自由模式
          </Button>
        </div>
        <p className="text-xs text-text-secondary text-center mt-3">
          新一轮训练不会清除历史数据，只重置周期计数
        </p>
      </Modal>
    </div>
  )
}
