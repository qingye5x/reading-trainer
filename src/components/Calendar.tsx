import { useState } from 'react'
import { useTrainingStore } from '../stores/trainingStore'
import { getMonthDays, getTodayStr } from '../utils/dateUtils'

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

export function Calendar() {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth())
  const dailyLog = useTrainingStore((s) => s.dailyLog)
  const todayStr = getTodayStr()

  const days = getMonthDays(year, month)

  const goToPrev = () => {
    if (month === 0) {
      setYear(year - 1)
      setMonth(11)
    } else {
      setMonth(month - 1)
    }
  }

  const goToNext = () => {
    if (month === 11) {
      setYear(year + 1)
      setMonth(0)
    } else {
      setMonth(month + 1)
    }
  }

  const getDayStatus = (dateStr: string) => {
    const log = dailyLog[dateStr]
    if (!log) return 'none'
    if (log.completedFullSession) return 'full'
    return 'partial'
  }

  return (
    <div className="bg-bg-card rounded-2xl p-4 shadow-sm border border-border">
      <div className="flex items-center justify-between mb-3">
        <button onClick={goToPrev} className="p-2 text-text-secondary hover:text-text">
          ‹
        </button>
        <span className="font-bold text-text">
          {year}年{month + 1}月
        </span>
        <button onClick={goToNext} className="p-2 text-text-secondary hover:text-text">
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-xs text-text-secondary font-medium py-1">
            {d}
          </div>
        ))}

        {days.map((day, i) => {
          const status = getDayStatus(day.date)
          const isToday = day.date === todayStr
          const dimmed = !day.isCurrentMonth

          return (
            <div
              key={i}
              className={`relative flex items-center justify-center h-9 text-sm rounded-full ${
                dimmed ? 'text-gray-300' : 'text-text'
              } ${isToday ? 'ring-2 ring-primary ring-offset-1' : ''}`}
            >
              {day.day}
              {status === 'full' && day.isCurrentMonth && (
                <span className="absolute -bottom-0.5 text-[8px] leading-none text-gold">★</span>
              )}
              {status === 'partial' && day.isCurrentMonth && (
                <span className="absolute -bottom-0.5 w-1.5 h-1.5 rounded-full bg-success" />
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
