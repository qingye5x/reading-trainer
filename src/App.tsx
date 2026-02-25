import { useEffect } from 'react'
import { useRouter } from './hooks/useRouter'
import { useSettingsStore } from './stores/settingsStore'
import { useContentStore } from './stores/contentStore'
import { useTrainingStore } from './stores/trainingStore'
import { TabBar } from './components/TabBar'
import { MilestonePopup } from './components/MilestonePopup'
import { HomePage } from './pages/HomePage'
import { ProgressPage } from './pages/ProgressPage'
import { ContentPage } from './pages/ContentPage'
import { SettingsPage } from './pages/SettingsPage'
import { DailyTraining } from './pages/DailyTraining'
import { OnboardingPage } from './pages/OnboardingPage'
import { SchulteGrid } from './modules/SchulteGrid'
import { SimilarChars } from './modules/SimilarChars'
import { WordSpeed } from './modules/WordSpeed'
import { ReadAloud } from './modules/ReadAloud'

const TAB_ROUTES = ['/', '/progress', '/content', '/settings']

function Router() {
  const { route, navigate } = useRouter()

  const onModuleComplete = () => navigate('/')

  switch (route.path) {
    case '/':
      return <HomePage />
    case '/progress':
      return <ProgressPage />
    case '/content':
      return <ContentPage />
    case '/settings':
      return <SettingsPage />
    case '/daily-training':
      return <DailyTraining />
    case '/module/m1':
      return <SchulteGrid onComplete={onModuleComplete} />
    case '/module/m2':
      return <SimilarChars onComplete={onModuleComplete} />
    case '/module/m3':
      return <WordSpeed onComplete={onModuleComplete} />
    case '/module/m4':
      return <ReadAloud onComplete={onModuleComplete} />
    default:
      return <HomePage />
  }
}

export default function App() {
  const initialized = useSettingsStore((s) => s.initialized)
  const initContent = useContentStore((s) => s.initContent)
  const { route } = useRouter()
  const streak = useTrainingStore((s) => s.streak)
  const backupReminderShown = useTrainingStore((s) => s.backupReminderShown)
  const setBackupReminderShown = useTrainingStore((s) => s.setBackupReminderShown)

  useEffect(() => {
    initContent()
  }, [initContent])

  useEffect(() => {
    if (streak.totalTrainingDays >= 7 && !backupReminderShown) {
      setTimeout(() => {
        if (window.confirm('你已经连续训练 7 天了！建议定期备份训练数据，以防丢失哦！\n\n前往设置页导出数据？')) {
          window.location.hash = '/settings'
        }
        setBackupReminderShown()
      }, 2000)
    }
  }, [streak.totalTrainingDays, backupReminderShown, setBackupReminderShown])

  if (!initialized) {
    return <OnboardingPage />
  }

  const showTabBar = TAB_ROUTES.includes(route.path)

  return (
    <div className="max-w-lg mx-auto min-h-screen relative">
      <Router />
      {showTabBar && <TabBar />}
      <MilestonePopup />
    </div>
  )
}
