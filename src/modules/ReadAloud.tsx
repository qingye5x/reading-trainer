import { useState, useEffect, useRef } from 'react'
import { useContentStore } from '../stores/contentStore'
import { useTrainingStore } from '../stores/trainingStore'
import { useSettingsStore } from '../stores/settingsStore'
import { useMilestoneCheck } from '../hooks/useMilestoneCheck'
import { ResultScreen } from '../components/ResultScreen'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import type { Article, ArticleStatus, FontSizeSetting } from '../types'

interface ReadAloudProps {
  onComplete?: () => void
}

function getArticleStatus(
  articleId: string,
  readHistory: Record<string, { readCount: number; mastered: boolean }>
): ArticleStatus {
  const history = readHistory[articleId]
  if (!history || history.readCount === 0) return 'not_started'
  if (history.mastered) return 'mastered'
  return 'practicing'
}

const statusLabels: Record<ArticleStatus, { text: string; color: string }> = {
  not_started: { text: '未开始', color: 'text-text-secondary bg-gray-100' },
  practicing: { text: '练习中', color: 'text-primary bg-primary/10' },
  mastered: { text: '已达标', color: 'text-success bg-success-light' },
}

const fontSizeMap: Record<FontSizeSetting, string> = {
  standard: 'text-xl',
  large: 'text-2xl',
  xlarge: 'text-3xl',
}

export function ReadAloud({ onComplete }: ReadAloudProps) {
  const articles = useContentStore((s) => s.articles)
  const articleReadHistory = useTrainingStore((s) => s.articleReadHistory)
  const updateArticleReadHistory = useTrainingStore((s) => s.updateArticleReadHistory)
  const addM4Record = useTrainingStore((s) => s.addM4Record)
  const logModuleCompletion = useTrainingStore((s) => s.logModuleCompletion)
  const moduleHistory = useTrainingStore((s) => s.moduleHistory)
  const fontSize = useSettingsStore((s) => s.fontSize)
  const lineOcclusion = useSettingsStore((s) => s.lineOcclusion)
  const targetWPM = useSettingsStore((s) => s.targetWPM)
  const { checkMilestones } = useMilestoneCheck()

  const [view, setView] = useState<'list' | 'reading' | 'done'>('list')
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null)
  const [isReading, setIsReading] = useState(false)
  const [errors, setErrors] = useState(0)
  const [startTime, setStartTime] = useState(0)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [occlusionLine, setOcclusionLine] = useState(0)
  const [useOcclusion, setUseOcclusion] = useState(lineOcclusion)
  const timerRef = useRef<number>(0)

  const sortedArticles = [...articles].sort((a, b) => a.difficulty - b.difficulty)

  useEffect(() => {
    if (!isReading) return
    timerRef.current = window.setInterval(() => {
      setElapsedTime((Date.now() - startTime) / 1000)
    }, 100)
    return () => clearInterval(timerRef.current)
  }, [isReading, startTime])

  const handleSelectArticle = (article: Article) => {
    setSelectedArticle(article)
    setErrors(0)
    setIsReading(false)
    setElapsedTime(0)
    setOcclusionLine(0)
    setUseOcclusion(lineOcclusion)
    setView('reading')
  }

  const handleStartReading = () => {
    setIsReading(true)
    setStartTime(Date.now())
    setErrors(0)
  }

  const handleMarkError = () => {
    setErrors((e) => e + 1)
  }

  const handleFinish = () => {
    if (!selectedArticle) return
    clearInterval(timerRef.current)
    setIsReading(false)

    const finalTime = (Date.now() - startTime) / 1000
    setElapsedTime(finalTime)

    const charCount = selectedArticle.charCount
    const wpm = Math.round((charCount / finalTime) * 60)

    const readHistory = articleReadHistory[selectedArticle.id]
    const readCount = (readHistory?.readCount || 0) + 1

    addM4Record({
      date: new Date().toISOString(),
      articleId: selectedArticle.id,
      totalChars: charCount,
      duration: Math.round(finalTime),
      wpm,
      errors,
      readCount,
    })
    updateArticleReadHistory(selectedArticle.id, wpm, errors, targetWPM)
    logModuleCompletion('M4', finalTime)
    checkMilestones()
    setView('done')
  }

  if (view === 'done' && selectedArticle) {
    const charCount = selectedArticle.charCount
    const wpm = Math.round((charCount / elapsedTime) * 60)
    const readHistory = articleReadHistory[selectedArticle.id]
    const readCount = readHistory?.readCount || 1
    const mastered = wpm >= targetWPM && errors <= 2

    const lastRecord = moduleHistory.M4.length >= 2
      ? moduleHistory.M4[moduleHistory.M4.length - 2]
      : null
    const comparison = lastRecord
      ? wpm > lastRecord.wpm
        ? `朗读速度提升了 ${wpm - lastRecord.wpm} 字/分钟！`
        : wpm === lastRecord.wpm
        ? '和上次速度一样，稳定发挥！'
        : '继续练习，速度会越来越快！'
      : '这是你的第一次记录，期待下次的进步！'

    return (
      <ResultScreen
        title="朗读计时 · 完成！"
        mainValue={`${wpm}`}
        mainLabel="字/分钟"
        stats={[
          { label: '总用时', value: `${Math.round(elapsedTime)}秒` },
          { label: '错误次数', value: `${errors} 次` },
          { label: '第几次朗读', value: `第 ${readCount} 次` },
          { label: '是否达标', value: mastered ? '已达标 ✓' : '继续努力' },
        ]}
        comparison={comparison}
        onNext={() => {
          if (mastered) {
            if (onComplete) {
              onComplete()
            } else {
              setView('list')
            }
          } else {
            handleSelectArticle(selectedArticle)
          }
        }}
        nextLabel={mastered ? (onComplete ? '继续训练' : '选择文章') : '再读一次'}
      />
    )
  }

  if (view === 'reading' && selectedArticle) {
    const lines = selectedArticle.content.split(/(?<=。|！|？|；|，)/).filter(Boolean)

    return (
      <div className="min-h-screen bg-bg pb-24">
        <div className="sticky top-0 bg-bg/95 backdrop-blur-sm z-10 p-4 border-b border-border">
          <div className="flex items-center justify-between">
            <button onClick={() => setView('list')} className="text-text-secondary text-sm">
              ← 返回
            </button>
            <span className="font-bold text-sm truncate mx-2">{selectedArticle.title}</span>
            <span className="text-sm text-text-secondary">{selectedArticle.charCount}字</span>
          </div>
          {isReading && (
            <div className="flex items-center justify-between mt-2 text-sm">
              <span className="text-primary font-mono">{elapsedTime.toFixed(1)}s</span>
              <span className="text-danger">错误: {errors}</span>
            </div>
          )}
        </div>

        <div className="p-6 max-w-lg mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <label className="text-xs text-text-secondary">遮挡模式</label>
            <button
              onClick={() => setUseOcclusion(!useOcclusion)}
              className={`w-10 h-6 rounded-full transition-colors ${useOcclusion ? 'bg-primary' : 'bg-gray-300'}`}
            >
              <div className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${useOcclusion ? 'translate-x-4' : 'translate-x-0.5'}`} />
            </button>
          </div>

          <div className={`${fontSizeMap[fontSize]} leading-loose text-text`}>
            {useOcclusion ? (
              lines.map((line, i) => (
                <span
                  key={i}
                  className={`${i > occlusionLine ? 'opacity-10 blur-sm' : ''} transition-all duration-300 cursor-pointer`}
                  onClick={() => {
                    if (i === occlusionLine + 1) setOcclusionLine(i)
                  }}
                >
                  {line}
                </span>
              ))
            ) : (
              <p>{selectedArticle.content}</p>
            )}
          </div>
        </div>

        {!isReading ? (
          <div className="fixed bottom-6 left-0 right-0 flex justify-center">
            <Button size="lg" onClick={handleStartReading}>
              开始朗读
            </Button>
          </div>
        ) : (
          <div className="fixed bottom-6 left-0 right-0 flex justify-center gap-4 px-6">
            <Button size="lg" onClick={handleFinish}>
              完成
            </Button>
            <button
              onClick={handleMarkError}
              className="w-14 h-14 rounded-full bg-danger text-white font-bold text-sm shadow-lg active:scale-95 transition-transform"
            >
              标记<br/>错误
            </button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg pb-20">
      <div className="p-4">
        <div className="flex items-center gap-2 mb-4">
          {onComplete && (
            <button onClick={onComplete} className="text-text-secondary text-sm">← 返回</button>
          )}
          <h2 className="text-xl font-bold">朗读计时</h2>
        </div>

        <div className="space-y-3">
          {sortedArticles.map((article) => {
            const status = getArticleStatus(article.id, articleReadHistory)
            const sl = statusLabels[status]
            const history = articleReadHistory[article.id]

            return (
              <Card key={article.id} onClick={() => handleSelectArticle(article)}>
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-text truncate">{article.title}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${sl.color}`}>
                        {sl.text}
                      </span>
                    </div>
                    <div className="text-xs text-text-secondary">
                      {article.charCount} 字
                      {history && history.readCount > 0 && ` · 已读 ${history.readCount} 次`}
                      {history && history.bestWPM > 0 && ` · 最快 ${history.bestWPM} 字/分`}
                    </div>
                  </div>
                  <span className="text-text-secondary text-lg ml-2">›</span>
                </div>
              </Card>
            )
          })}
        </div>
      </div>
    </div>
  )
}
