import { useState, useRef } from 'react'
import { useSettingsStore } from '../stores/settingsStore'
import { useTrainingStore } from '../stores/trainingStore'
import { useContentStore } from '../stores/contentStore'
import { useMilestoneStore } from '../stores/milestoneStore'
import { exportAllData, importData, resetAllData } from '../utils/exportImport'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'
import type { FontSizeSetting } from '../types'

export function SettingsPage() {
  const settings = useSettingsStore()
  const resetTraining = useTrainingStore((s) => s.resetTraining)
  const resetContent = useContentStore((s) => s.resetContent)
  const resetMilestones = useMilestoneStore((s) => s.resetMilestones)

  const [showResetConfirm1, setShowResetConfirm1] = useState(false)
  const [showResetConfirm2, setShowResetConfirm2] = useState(false)
  const [resetInput, setResetInput] = useState('')
  const [importStatus, setImportStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const success = await importData(file)
    setImportStatus(success ? 'success' : 'error')
    if (success) {
      setTimeout(() => window.location.reload(), 1500)
    }
    setTimeout(() => setImportStatus('idle'), 3000)
  }

  const handleReset = () => {
    if (resetInput !== '重置') return
    resetAllData()
    resetTraining()
    resetContent()
    resetMilestones()
    settings.resetSettings()
    setShowResetConfirm2(false)
    setShowResetConfirm1(false)
    setResetInput('')
    window.location.reload()
  }

  return (
    <div className="pb-20">
      <div className="p-4 space-y-4">
        <h2 className="text-xl font-bold">设置</h2>

        <Card>
          <h3 className="font-bold text-sm mb-3">训练周期</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">训练开始日期</span>
              <input
                type="date"
                value={settings.startDate}
                onChange={(e) => settings.setStartDate(e.target.value)}
                className="text-sm border border-border rounded-lg px-3 py-1.5 outline-none focus:border-primary"
              />
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-bold text-sm mb-3">训练参数</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">每轮形近字题数</span>
              <div className="flex gap-1">
                {[10, 15, 20].map((n) => (
                  <button
                    key={n}
                    onClick={() => settings.updateSettings({ similarCharCount: n })}
                    className={`px-3 py-1 rounded-lg text-sm ${
                      settings.similarCharCount === n
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-text-secondary'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">每轮词语速读数</span>
              <div className="flex gap-1">
                {[20, 30, 40].map((n) => (
                  <button
                    key={n}
                    onClick={() => settings.updateSettings({ wordSpeedCount: n })}
                    className={`px-3 py-1 rounded-lg text-sm ${
                      settings.wordSpeedCount === n
                        ? 'bg-primary text-white'
                        : 'bg-gray-100 text-text-secondary'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">朗读达标速度</span>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={100}
                  max={200}
                  step={10}
                  value={settings.targetWPM}
                  onChange={(e) => settings.updateSettings({ targetWPM: Number(e.target.value) })}
                  className="w-24"
                />
                <span className="text-sm font-mono w-16 text-right">{settings.targetWPM} 字/分</span>
              </div>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-bold text-sm mb-3">显示与反馈</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">显示字号</span>
              <div className="flex gap-1">
                {(['standard', 'large', 'xlarge'] as FontSizeSetting[]).map((size) => {
                  const labels = { standard: '标准', large: '大字', xlarge: '超大字' }
                  return (
                    <button
                      key={size}
                      onClick={() => settings.setFontSize(size)}
                      className={`px-3 py-1 rounded-lg text-sm ${
                        settings.fontSize === size
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 text-text-secondary'
                      }`}
                    >
                      {labels[size]}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">逐行遮挡模式</span>
              <button
                onClick={() => settings.updateSettings({ lineOcclusion: !settings.lineOcclusion })}
                className={`w-12 h-7 rounded-full transition-colors ${
                  settings.lineOcclusion ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`w-5.5 h-5.5 bg-white rounded-full shadow transition-transform mx-0.5 ${
                    settings.lineOcclusion ? 'translate-x-5' : 'translate-x-0'
                  }`}
                  style={{ width: 22, height: 22 }}
                />
              </button>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-text-secondary">声音反馈</span>
              <button
                onClick={() => settings.updateSettings({ soundFeedback: !settings.soundFeedback })}
                className={`w-12 h-7 rounded-full transition-colors ${
                  settings.soundFeedback ? 'bg-primary' : 'bg-gray-300'
                }`}
              >
                <div
                  className={`bg-white rounded-full shadow transition-transform mx-0.5 ${
                    settings.soundFeedback ? 'translate-x-5' : 'translate-x-0'
                  }`}
                  style={{ width: 22, height: 22 }}
                />
              </button>
            </div>
          </div>
        </Card>

        <Card>
          <h3 className="font-bold text-sm mb-3">数据管理</h3>
          <div className="space-y-3">
            <Button variant="secondary" fullWidth onClick={exportAllData}>
              导出所有数据
            </Button>
            <Button
              variant="secondary"
              fullWidth
              onClick={() => fileInputRef.current?.click()}
            >
              导入数据
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImport}
              className="hidden"
            />
            {importStatus === 'success' && (
              <p className="text-sm text-success text-center">导入成功，页面即将刷新...</p>
            )}
            {importStatus === 'error' && (
              <p className="text-sm text-danger text-center">导入失败，请检查文件格式</p>
            )}
          </div>
        </Card>

        <details className="mt-8">
          <summary className="text-sm text-text-secondary cursor-pointer">
            高级选项
          </summary>
          <div className="mt-4">
            <button
              onClick={() => setShowResetConfirm1(true)}
              className="text-danger text-sm"
            >
              重置所有数据
            </button>
          </div>
        </details>
      </div>

      <Modal
        open={showResetConfirm1}
        onClose={() => setShowResetConfirm1(false)}
        title="确认重置"
      >
        <p className="text-sm text-text-secondary mb-4">
          确定要重置所有训练数据吗？此操作将清除所有训练记录、打卡数据、自定义内容和设置，且不可恢复。
        </p>
        <p className="text-xs text-warning mb-4">
          建议在重置前先导出数据备份 ·{' '}
          <button
            className="text-primary underline"
            onClick={() => {
              exportAllData()
              setShowResetConfirm1(false)
            }}
          >
            先去导出
          </button>
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth onClick={() => setShowResetConfirm1(false)}>
            取消
          </Button>
          <Button variant="danger" fullWidth onClick={() => {
            setShowResetConfirm1(false)
            setShowResetConfirm2(true)
          }}>
            确认重置
          </Button>
        </div>
      </Modal>

      <Modal
        open={showResetConfirm2}
        onClose={() => {
          setShowResetConfirm2(false)
          setResetInput('')
        }}
        title="最终确认"
      >
        <p className="text-sm text-text-secondary mb-4">
          请输入"重置"两个字来确认操作
        </p>
        <input
          type="text"
          value={resetInput}
          onChange={(e) => setResetInput(e.target.value)}
          placeholder='请输入"重置"'
          className="w-full border border-border rounded-xl px-4 py-3 text-base mb-4 outline-none focus:border-danger"
        />
        <Button
          variant="danger"
          fullWidth
          disabled={resetInput !== '重置'}
          onClick={handleReset}
        >
          确认重置所有数据
        </Button>
      </Modal>
    </div>
  )
}
