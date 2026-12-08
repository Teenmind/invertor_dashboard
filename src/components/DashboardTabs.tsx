import { useRef, type KeyboardEvent, type ReactNode } from 'react'

export const tabs = [
  { id: 'overview', label: 'System overview' },
  { id: 'energy', label: 'Energy outlook' },
  { id: 'statistics', label: 'Statistics' },
] as const

export type TabId = typeof tabs[number]['id']

interface TabsProps {
  activeTab: TabId
  onChange: (tab: TabId) => void
}

export function DashboardTabs({ activeTab, onChange }: TabsProps) {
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
    if (nextTab) onChange(nextTab.id)
    tabButtons.current[next]?.focus()
  }

  return <div role="tablist" aria-label="Dashboard sections" className="flex gap-1 overflow-x-auto pb-1 sm:pb-0">
    {tabs.map((tab, index) => <button
      key={tab.id}
      ref={(element) => { tabButtons.current[index] = element }}
      type="button"
      id={`tab-${tab.id}`}
      role="tab"
      aria-controls={`panel-${tab.id}`}
      aria-selected={activeTab === tab.id}
      tabIndex={activeTab === tab.id ? 0 : -1}
      onClick={() => onChange(tab.id)}
      onKeyDown={(event) => handleKeyDown(event, index)}
      className={`shrink-0 rounded-lg px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 dark:focus-visible:outline-emerald-300 ${activeTab === tab.id ? 'bg-emerald-700 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-900/50 hover:text-emerald-800 dark:hover:text-emerald-200'}`}
    >{tab.label}</button>)}
  </div>
}

interface PanelsProps {
  activeTab: TabId
  overview: ReactNode
  energy: ReactNode
  statistics: ReactNode
}

export function DashboardPanels({ activeTab, overview, energy, statistics }: PanelsProps) {
  const panels = { overview, energy, statistics }
  return <>{tabs.map((tab) => <section key={tab.id} id={`panel-${tab.id}`} role="tabpanel" aria-labelledby={`tab-${tab.id}`} hidden={activeTab !== tab.id} tabIndex={0}>
    {panels[tab.id]}
  </section>)}</>
}
