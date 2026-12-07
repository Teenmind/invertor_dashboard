import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react'

const tabs = [
  { id: 'overview', label: 'System overview' },
  { id: 'energy', label: 'Energy outlook' },
  { id: 'statistics', label: 'Statistics' },
] as const

type TabId = typeof tabs[number]['id']

interface Props {
  overview: ReactNode
  energy: ReactNode
  statistics: ReactNode
}

export function DashboardTabs(panels: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([])

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = tabs.length - 1
    else return
    event.preventDefault()
    const nextTab = tabs[next]
    if (nextTab) setActiveTab(nextTab.id)
    tabButtons.current[next]?.focus()
  }

  return <>
    <div role="tablist" aria-label="Dashboard sections" className="mb-8 flex gap-2 overflow-x-auto border-b border-slate-200 pb-2">
      {tabs.map((tab, index) => <button
        key={tab.id}
        ref={(element) => { tabButtons.current[index] = element }}
        type="button"
        id={`tab-${tab.id}`}
        role="tab"
        aria-controls={`panel-${tab.id}`}
        aria-selected={activeTab === tab.id}
        tabIndex={activeTab === tab.id ? 0 : -1}
        onClick={() => setActiveTab(tab.id)}
        onKeyDown={(event) => handleKeyDown(event, index)}
        className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${activeTab === tab.id ? 'bg-emerald-700 text-white' : 'bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'}`}
      >{tab.label}</button>)}
    </div>
    {tabs.map((tab) => <section key={tab.id} id={`panel-${tab.id}`} role="tabpanel" aria-labelledby={`tab-${tab.id}`} hidden={activeTab !== tab.id} tabIndex={0}>
      {panels[tab.id]}
    </section>)}
  </>
}
