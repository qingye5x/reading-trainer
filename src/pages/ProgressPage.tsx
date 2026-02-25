import { useTrainingStore } from '../stores/trainingStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useMilestoneStore, MILESTONE_CONFIGS } from '../stores/milestoneStore'
import { getCurrentWeek, getTodayStr } from '../utils/dateUtils'
import { Card } from '../components/ui/Card'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'

function getWeekTrainingCount(dailyLog: Record<string, unknown>): number {
  const today = new Date()
  const dayOfWeek = today.getDay()
  const weekStart = new Date(today)
  weekStart.setDate(today.getDate() - dayOfWeek)
  const weekStartStr = weekStart.toISOString().slice(0, 10)

  return Object.keys(dailyLog).filter((d) => d >= weekStartStr && d <= getTodayStr()).length
}

export function ProgressPage() {
  const streak = useTrainingStore((s) => s.streak)
  const dailyLog = useTrainingStore((s) => s.dailyLog)
  const moduleHistory = useTrainingStore((s) => s.moduleHistory)
  const startDate = useSettingsStore((s) => s.startDate)
  const milestones = useMilestoneStore((s) => s.milestones)

  const week = getCurrentWeek(startDate)
  const weekCount = getWeekTrainingCount(dailyLog)

  const m1Data = moduleHistory.M1.map((r, i) => ({
    name: `${i + 1}`,
    value: r.time,
  }))

  const m2Data = moduleHistory.M2.map((r, i) => ({
    name: `${i + 1}`,
    value: r.totalQuestions > 0 ? Math.round((r.correct / r.totalQuestions) * 100) : 0,
  }))

  const m3Data = moduleHistory.M3.map((r, i) => ({
    name: `${i + 1}`,
    value: r.totalWords > 0 ? Math.round((r.correct / r.totalWords) * 100) : 0,
  }))

  const m4Data = moduleHistory.M4.map((r, i) => ({
    name: `${i + 1}`,
    value: r.wpm,
  }))

  const getTrend = (
    data: { value: number }[],
    label: string,
    unit: string,
    ascending: boolean
  ): string => {
    if (data.length < 2) return '数据还不够多，继续训练吧！'
    const first = data[0].value
    const last = data[data.length - 1].value
    const diff = Math.abs(last - first)
    const pct = Math.round((diff / Math.max(first, 1)) * 100)
    if (ascending) {
      return last > first
        ? `${label}从 ${first}${unit} 提升到了 ${last}${unit}，进步了 ${pct}%！`
        : `${label}保持在 ${last}${unit}，继续加油！`
    }
    return last < first
      ? `${label}从 ${first}${unit} 进步到了 ${last}${unit}，快了 ${pct}%！`
      : `${label}保持在 ${last}${unit}，继续加油！`
  }

  const charts = [
    {
      title: '舒尔特方格 · 完成时间',
      data: m1Data,
      color: '#F97316',
      trend: getTrend(m1Data, '平均用时', '秒', false),
      unit: '秒',
    },
    {
      title: '形近字辨析 · 正确率',
      data: m2Data,
      color: '#3B82F6',
      trend: getTrend(m2Data, '正确率', '%', true),
      unit: '%',
    },
    {
      title: '词语速读 · 正确率',
      data: m3Data,
      color: '#22C55E',
      trend: getTrend(m3Data, '正确率', '%', true),
      unit: '%',
    },
    {
      title: '朗读计时 · 字/分钟',
      data: m4Data,
      color: '#EAB308',
      trend: getTrend(m4Data, '朗读速度', '字/分', true),
      unit: '字/分',
    },
  ]

  return (
    <div className="pb-20">
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-bold">进步看板</h2>

        <div className="grid grid-cols-2 gap-3">
          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-text">{streak.totalTrainingDays}</div>
              <div className="text-xs text-text-secondary">累计训练天数</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{streak.currentStreak} 🔥</div>
              <div className="text-xs text-text-secondary">连续打卡</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-text">{weekCount} / 7</div>
              <div className="text-xs text-text-secondary">本周训练</div>
            </div>
          </Card>
          <Card>
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">第 {week} 周</div>
              <div className="text-xs text-text-secondary">周期进度</div>
            </div>
          </Card>
        </div>

        {charts.map((chart) => (
          <Card key={chart.title}>
            <h3 className="font-bold text-sm mb-3">{chart.title}</h3>
            {chart.data.length > 0 ? (
              <>
                <div className="h-40">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chart.data}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} width={35} />
                      <Tooltip
                        contentStyle={{ fontSize: 12, borderRadius: 8 }}
                        formatter={(value) => [`${value} ${chart.unit}`, '']}
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke={chart.color}
                        strokeWidth={2}
                        dot={{ r: 3 }}
                        activeDot={{ r: 5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <p className="text-xs text-text-secondary mt-2">{chart.trend}</p>
              </>
            ) : (
              <p className="text-sm text-text-secondary text-center py-8">
                还没有训练数据，快去训练吧！
              </p>
            )}
          </Card>
        ))}

        <Card>
          <h3 className="font-bold text-sm mb-4">勋章墙</h3>
          <div className="grid grid-cols-4 gap-3">
            {MILESTONE_CONFIGS.map((m) => {
              const achieved = milestones[m.key].achieved
              return (
                <div key={m.key} className="text-center">
                  <div className={`text-3xl ${achieved ? '' : 'grayscale opacity-30'}`}>
                    {m.icon}
                  </div>
                  <div className={`text-xs mt-1 ${achieved ? 'text-text font-medium' : 'text-text-secondary'}`}>
                    {m.title}
                  </div>
                  {!achieved && (
                    <div className="text-[10px] text-text-secondary mt-0.5">{m.description}</div>
                  )}
                </div>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
