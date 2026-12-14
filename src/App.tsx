import { useCallback, useState } from 'react'
import RestTimer from './components/RestTimer'
import Nutrition from './screens/Nutrition'
import Progress from './screens/Progress'
import Settings from './screens/Settings'
import Today from './screens/Today'

const TABS = [
  { id: 'today', label: 'Bugün', icon: '🏋️' },
  { id: 'progress', label: 'İlerleme', icon: '📈' },
  { id: 'nutrition', label: 'Beslenme', icon: '🍽️' },
  { id: 'settings', label: 'Ayarlar', icon: '⚙️' },
] as const

type Tab = (typeof TABS)[number]['id']

export default function App() {
  const [tab, setTab] = useState<Tab>('today')
  const [timer, setTimer] = useState<{ seconds: number; nonce: number } | null>(null)

  const startRest = useCallback((seconds: number) => setTimer({ seconds, nonce: Date.now() }), [])

  return (
    <>
      <main>
        {tab === 'today' && <Today onRest={startRest} />}
        {tab === 'progress' && <Progress />}
        {tab === 'nutrition' && <Nutrition />}
        {tab === 'settings' && <Settings />}
      </main>

      <RestTimer request={timer} onClose={() => setTimer(null)} />

      <nav className="tabbar" aria-label="Ana menü">
        {TABS.map((t) => (
          <button key={t.id} className={tab === t.id ? 'on' : ''} onClick={() => setTab(t.id)} aria-current={tab === t.id}>
            <span aria-hidden>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </nav>
    </>
  )
}
