import { useRouter } from '../hooks/useRouter'

const tabs = [
  { path: '/', label: '首页', icon: '🏠' },
  { path: '/progress', label: '进步', icon: '📊' },
  { path: '/content', label: '内容', icon: '📝' },
  { path: '/settings', label: '设置', icon: '⚙️' },
]

export function TabBar() {
  const { route, navigate } = useRouter()

  const currentTab = tabs.find((t) => t.path === route.path) ? route.path : '/'

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-bg-card border-t border-border safe-area-bottom z-40">
      <div className="flex justify-around items-center h-14 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.path
          return (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
                isActive ? 'text-primary' : 'text-text-secondary'
              }`}
            >
              <span className="text-xl leading-none">{tab.icon}</span>
              <span className="text-xs mt-1 font-medium">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
