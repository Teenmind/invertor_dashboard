import { useState } from 'react'
import { BackendRecovery } from './components/BackendRecovery'
import { DashboardPanels, DashboardTabs, type TabId } from './components/DashboardTabs'
import { EnergyPanel } from './components/EnergyPanel'
import { OverviewPage } from './components/OverviewPage'
import { StatisticsPage } from './components/StatisticsPage'
import { ThemeSelect } from './components/ThemeSelect'
import { STALE_AFTER_MS } from './config'
import { useColorTheme } from './hooks/useColorTheme'
import { useReadings } from './hooks/useReadings'
import { useOutageSessions } from './hooks/useOutageSessions'

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview')
  const { theme, chooseTheme } = useColorTheme()
  const { readings, health, energy, energyLoading, energyError, source, loading, error, now } = useReadings()
  const history = useOutageSessions(source === 'api')
  const snapshotTime = readings ? Date.parse(readings.timestamp) : NaN
  const stale = source === 'api' && (!Number.isFinite(snapshotTime) || now - snapshotTime > STALE_AFTER_MS)
  const unhealthy = (readings && readings.status !== 'ok') || (health && health.status !== 'ok')
  const backendError = typeof health?.lastError === 'string' ? health.lastError : health?.lastError?.message
  const status = loading ? 'Loading' : !readings ? 'Unavailable' : error || energyError || unhealthy ? 'Error' : stale ? 'Stale' : 'Live'
  const statusStyle = status === 'Live'
    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 ring-emerald-200 dark:ring-emerald-800'
    : status === 'Loading'
      ? 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 ring-slate-200 dark:ring-slate-700'
      : 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 ring-amber-200 dark:ring-amber-800'
  const connectionError = error || energyError

  return <div className="min-h-screen bg-[#f5f7f5] dark:bg-[#0b1513]">
    <header className="border-b border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-xl font-bold text-white" aria-hidden="true">↯</div>
          <div>
            <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-slate-100">Inverter Monitor</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">Local monitoring dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <ThemeSelect theme={theme} onChange={chooseTheme} />
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ${statusStyle}`} role="status">
            <span className="h-1.5 w-1.5 rounded-full bg-current" />{status}
          </span>
        </div>
      </div>
      <nav className="mx-auto max-w-6xl px-5 pb-2 sm:px-8" aria-label="Dashboard navigation">
        <DashboardTabs activeTab={activeTab} onChange={setActiveTab} />
      </nav>
    </header>

    <main className="mx-auto max-w-6xl px-5 pb-12 pt-8 sm:px-8">
      {error && import.meta.env.DEV && <BackendRecovery error={error} />}
      {(connectionError || unhealthy || stale) && !(error && import.meta.env.DEV) &&
        <div className="mb-6 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-5 py-4 text-sm text-amber-900 dark:text-amber-200" role="alert">
          <strong>{connectionError || unhealthy ? 'Connection or backend error.' : 'Snapshot is stale.'}</strong>{' '}
          {connectionError || backendError || (stale ? 'The latest snapshot is more than 30 seconds old.' : 'The backend reports a non-OK status.')}
          {readings && ' Last received values remain visible below.'}
        </div>}

      <DashboardPanels activeTab={activeTab}
        overview={<OverviewPage readings={readings} energy={energy} energyLoading={energyLoading} energyError={energyError} now={now} loading={loading} error={error} />}
        energy={<EnergyPanel energy={energy} error={energyError} now={now} loading={loading} />}
        statistics={<StatisticsPage source={source} readings={readings} health={health} history={history} />}
      />
    </main>
  </div>
}
