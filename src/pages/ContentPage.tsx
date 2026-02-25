import { useState } from 'react'
import { useContentStore } from '../stores/contentStore'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { Modal } from '../components/ui/Modal'

type ContentTab = 'chars' | 'words' | 'articles'

export function ContentPage() {
  const {
    similarCharGroups,
    words,
    articles,
    addSimilarCharGroup,
    addWords,
    addArticle,
    removeCustomCharGroup,
    removeCustomWord,
    removeCustomArticle,
  } = useContentStore()

  const [activeTab, setActiveTab] = useState<ContentTab>('chars')
  const [showAddModal, setShowAddModal] = useState(false)

  const [charInput, setCharInput] = useState('')
  const [wordInput, setWordInput] = useState('')
  const [articleTitle, setArticleTitle] = useState('')
  const [articleContent, setArticleContent] = useState('')

  const handleAddChars = () => {
    const chars = charInput.split(/[,，、\s]+/).map((c) => c.trim()).filter(Boolean)
    if (chars.length >= 2) {
      addSimilarCharGroup(chars)
      setCharInput('')
      setShowAddModal(false)
    }
  }

  const handleAddWords = () => {
    const newWords = wordInput.split('\n').map((w) => w.trim()).filter(Boolean)
    if (newWords.length > 0) {
      addWords(newWords)
      setWordInput('')
      setShowAddModal(false)
    }
  }

  const handleAddArticle = () => {
    if (articleTitle.trim() && articleContent.trim()) {
      addArticle(articleTitle.trim(), articleContent.trim())
      setArticleTitle('')
      setArticleContent('')
      setShowAddModal(false)
    }
  }

  const tabs: { key: ContentTab; label: string; count: number }[] = [
    { key: 'chars', label: '形近字', count: similarCharGroups.length },
    { key: 'words', label: '词语', count: words.length },
    { key: 'articles', label: '文章', count: articles.length },
  ]

  return (
    <div className="pb-20">
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">内容管理</h2>
          <Button size="sm" onClick={() => setShowAddModal(true)}>
            添加
          </Button>
        </div>

        <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-4">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === t.key
                  ? 'bg-bg-card text-text shadow-sm'
                  : 'text-text-secondary'
              }`}
            >
              {t.label} ({t.count})
            </button>
          ))}
        </div>

        {activeTab === 'chars' && (
          <div className="space-y-2">
            {similarCharGroups.map((g) => (
              <Card key={g.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold tracking-wider">
                      {g.chars.join(' / ')}
                    </span>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-text-secondary">
                        {g.type === 'builtin' ? '内置' : '自定义'}
                      </span>
                      {g.mastered && (
                        <span className="text-xs text-success bg-success-light px-1.5 py-0.5 rounded-full">已掌握</span>
                      )}
                      {g.stats.totalAttempts > 0 && (
                        <span className="text-xs text-text-secondary">
                          正确率 {Math.round((g.stats.correctAttempts / g.stats.totalAttempts) * 100)}%
                        </span>
                      )}
                    </div>
                  </div>
                  {g.type === 'custom' && (
                    <button
                      onClick={() => removeCustomCharGroup(g.id)}
                      className="text-danger text-sm"
                    >
                      删除
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}

        {activeTab === 'words' && (
          <div className="space-y-1">
            {[2, 3, 4].map((len) => {
              const filtered = words.filter((w) => w.length === len)
              if (filtered.length === 0) return null
              return (
                <Card key={len}>
                  <h3 className="font-bold text-sm mb-2">{len} 字词 ({filtered.length} 个)</h3>
                  <div className="flex flex-wrap gap-2">
                    {filtered.slice(0, 50).map((w) => (
                      <span
                        key={w.word}
                        className={`text-sm px-2 py-1 rounded-lg ${
                          w.type === 'custom'
                            ? 'bg-primary/10 text-primary cursor-pointer'
                            : 'bg-gray-50 text-text-secondary'
                        }`}
                        onClick={() => {
                          if (w.type === 'custom') removeCustomWord(w.word)
                        }}
                      >
                        {w.word}
                        {w.type === 'custom' && ' ×'}
                      </span>
                    ))}
                    {filtered.length > 50 && (
                      <span className="text-xs text-text-secondary self-center">
                        ... 还有 {filtered.length - 50} 个
                      </span>
                    )}
                  </div>
                </Card>
              )
            })}
          </div>
        )}

        {activeTab === 'articles' && (
          <div className="space-y-2">
            {articles.map((a) => (
              <Card key={a.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-bold">{a.title}</div>
                    <div className="text-xs text-text-secondary mt-1">
                      {a.charCount} 字 · {a.type === 'builtin' ? '内置' : '自定义'}
                    </div>
                  </div>
                  {a.type === 'custom' && (
                    <button
                      onClick={() => removeCustomArticle(a.id)}
                      className="text-danger text-sm"
                    >
                      删除
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <Modal
        open={showAddModal}
        onClose={() => setShowAddModal(false)}
        title={`添加${activeTab === 'chars' ? '形近字' : activeTab === 'words' ? '词语' : '文章'}`}
      >
        {activeTab === 'chars' && (
          <div>
            <p className="text-sm text-text-secondary mb-3">
              输入一组形近字，用逗号分隔（至少 2 个字）
            </p>
            <input
              type="text"
              value={charInput}
              onChange={(e) => setCharInput(e.target.value)}
              placeholder="例如：拔, 拨"
              className="w-full border border-border rounded-xl px-4 py-3 text-base mb-4 outline-none focus:border-primary"
            />
            <Button fullWidth onClick={handleAddChars}>
              添加
            </Button>
          </div>
        )}

        {activeTab === 'words' && (
          <div>
            <p className="text-sm text-text-secondary mb-3">
              每行一个词语，支持批量添加
            </p>
            <textarea
              value={wordInput}
              onChange={(e) => setWordInput(e.target.value)}
              placeholder={'蒲公英\n向日葵\n百合花'}
              rows={6}
              className="w-full border border-border rounded-xl px-4 py-3 text-base mb-4 outline-none focus:border-primary resize-none"
            />
            <Button fullWidth onClick={handleAddWords}>
              添加
            </Button>
          </div>
        )}

        {activeTab === 'articles' && (
          <div>
            <input
              type="text"
              value={articleTitle}
              onChange={(e) => setArticleTitle(e.target.value)}
              placeholder="文章标题"
              className="w-full border border-border rounded-xl px-4 py-3 text-base mb-3 outline-none focus:border-primary"
            />
            <textarea
              value={articleContent}
              onChange={(e) => setArticleContent(e.target.value)}
              placeholder="粘贴或输入文章内容..."
              rows={8}
              className="w-full border border-border rounded-xl px-4 py-3 text-base mb-2 outline-none focus:border-primary resize-none"
            />
            {articleContent && (
              <p className="text-xs text-text-secondary mb-3">
                字数：{articleContent.replace(/\s/g, '').length}
              </p>
            )}
            <Button fullWidth onClick={handleAddArticle}>
              添加
            </Button>
          </div>
        )}
      </Modal>
    </div>
  )
}
