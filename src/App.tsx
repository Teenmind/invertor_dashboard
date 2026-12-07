import { useRef, useState, type KeyboardEvent } from 'react'
import { BackendRecovery } from './components/BackendRecovery'
import { EnergyPanel } from './components/EnergyPanel'
import { ManualBackfill } from './components/ManualBackfill'
import { MetricCard } from './components/MetricCard'
import { OutageHistory } from './components/OutageHistory'
import { POLL_INTERVAL_MS, STALE_AFTER_MS, useReadings } from './hooks/useReadings'
import { useOutageSessions } from './hooks/useOutageSessions'
import { findMeasurement, metrics } from './lib/measurements'

const tabs = [
  { id: 'overview', label: 'System overview' },
  { id: 'energy', label: 'Energy outlook' },
  { id: 'statistics', label: 'Statistics' },
] as const

type TabId = typeof tabs[number]['id']

function formatDate(value: string | null | undefined): string {
  if (!value) return 'No snapshot yet'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Invalid timestamp' : date.toLocaleString()
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const tabButtons = useRef<(HTMLButtonElement | null)[]>([])
  const { readings, health, energy, energyError, source, loading, error, now } = useReadings()
  const history = useOutageSessions(source === 'api')
  const snapshotTime = readings ? Date.parse(readings.timestamp) : NaN
  const stale = source === 'api' && (!Number.isFinite(snapshotTime) || now - snapshotTime > STALE_AFTER_MS)
  const unhealthy = (readings && readings.status !== 'ok') || (health && health.status !== 'ok')
  const backendError = typeof health?.lastError === 'string' ? health.lastError : health?.lastError?.message

  const status = loading ? 'Loading' : !readings ? 'Unavailable' : error || unhealthy ? 'Error' : stale ? 'Stale' : 'Live'
  const statusStyle = status === 'Live'
    ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
    : status === 'Loading'
      ? 'bg-slate-100 text-slate-700 ring-slate-200'
      : 'bg-amber-50 text-amber-800 ring-amber-200'

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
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

  return <div className="min-h-screen bg-[#f5f7f5]">
    <header className="border-b border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-xl font-bold text-white" aria-hidden="true">↯</div>
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900">Inverter Monitor</p>
            <p className="text-xs text-slate-500">Read-only dashboard</p>
          </div>
        </div>
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${statusStyle}`} role="status">
          <span className="h-1.5 w-1.5 rounded-full bg-current" />{status}
        </span>
      </div>
    </header>

    <main className="mx-auto max-w-6xl px-5 pb-12 pt-8 sm:px-8">
      {error && import.meta.env.DEV && <BackendRecovery error={error} />}
      {(error || unhealthy || stale) && !(error && import.meta.env.DEV) &&
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900" role="alert">
          <strong>{error || unhealthy ? 'Connection or backend error.' : 'Snapshot is stale.'}</strong>{' '}
          {error || backendError || (stale ? 'The latest snapshot is more than 30 seconds old.' : 'The backend reports a non-OK status.')}
          {readings && ' Last received values remain visible below.'}
        </div>}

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
          onKeyDown={(event) => handleTabKeyDown(event, index)}
          className={`shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700 ${activeTab === tab.id ? 'bg-emerald-700 text-white' : 'bg-white text-slate-600 hover:bg-emerald-50 hover:text-emerald-800'}`}
        >{tab.label}</button>)}
      </div>

      <section id="panel-overview" role="tabpanel" aria-labelledby="tab-overview" hidden={activeTab !== 'overview'} tabIndex={0}>
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700">System overview</p>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Your inverter at a glance</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">Current output and battery readings from the local snapshot API.</p>
          </div>
          <div className="text-sm text-slate-500 sm:text-right">
            <p className="font-medium text-slate-700">Snapshot time</p>
            <time dateTime={readings?.timestamp}>{formatDate(readings?.timestamp)}</time>
            <p className="mt-1 text-xs text-slate-400">Automatically checks every {POLL_INTERVAL_MS / 1000} seconds</p>
          </div>
        </div>
        {!loading && !readings && !error && <div className="mb-6 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600" role="status">No readings are available yet.</div>}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((metric) => <MetricCard key={metric.key} metric={metric} measurement={readings ? findMeasurement(readings, metric) : undefined} loading={loading} />)}
        </div>
      </section>

      <section id="panel-energy" role="tabpanel" aria-labelledby="tab-energy" hidden={activeTab !== 'energy'} tabIndex={0}>
        <EnergyPanel energy={energy} error={energyError} now={now} loading={loading} />
        <ManualBackfill energy={energy} />
      </section>

      <section id="panel-statistics" role="tabpanel" aria-labelledby="tab-statistics" hidden={activeTab !== 'statistics'} tabIndex={0}>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">Statistics</h1>
        <OutageHistory enabled={source === 'api'} {...history} />
        <section className="mt-6 grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 text-sm shadow-sm sm:grid-cols-3" aria-label="Data source details">
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Data source</p><p className="mt-2 font-semibold text-slate-800">{source === 'api' ? 'Local API' : 'Not connected'}</p></div>
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Logger ID</p><p className="mt-2 break-all font-semibold text-slate-800">{readings?.loggerId ?? '—'}</p></div>
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Backend snapshot</p><p className="mt-2 font-semibold text-slate-800">{formatDate(health?.lastSnapshotAt ?? readings?.timestamp)}</p></div>
        </section>
      </section>

      <p className="mt-6 text-center text-xs text-slate-400">Measurements with unknown confidence are not verified. This dashboard cannot control the inverter.</p>
    </main>
  </div>
}
