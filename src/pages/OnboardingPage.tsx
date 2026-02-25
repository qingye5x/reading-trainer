import { useState } from 'react'
import { useSettingsStore } from '../stores/settingsStore'
import { getTodayStr } from '../utils/dateUtils'
import { Button } from '../components/ui/Button'

export function OnboardingPage() {
  const setStartDate = useSettingsStore((s) => s.setStartDate)
  const [date, setDate] = useState(getTodayStr())

  const handleStart = () => {
    setStartDate(date)
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-bg">
      <div className="text-center max-w-sm">
        <div className="text-6xl mb-4">📚</div>
        <h1 className="text-2xl font-bold mb-2">阅读训练营</h1>
        <p className="text-text-secondary mb-8 leading-relaxed">
          每天 15-20 分钟，12 周提升阅读能力！
          <br />
          让我们开始吧！
        </p>

        <div className="bg-bg-card rounded-2xl p-6 shadow-sm border border-border mb-8">
          <label className="text-sm text-text-secondary block mb-2">
            设置训练开始日期
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full text-center text-lg border border-border rounded-xl px-4 py-3 outline-none focus:border-primary"
          />
        </div>

        <Button size="lg" fullWidth onClick={handleStart}>
          开始训练之旅
        </Button>
      </div>
    </div>
  )
}
