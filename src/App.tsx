import { MetricCard } from './components/MetricCard'
import { EnergyPanel } from './components/EnergyPanel'
import { POLL_INTERVAL_MS, STALE_AFTER_MS, useReadings } from './hooks/useReadings'
import { findMeasurement, metrics } from './lib/measurements'

function formatDate(value: string | null | undefined): string {
  if (!value) return 'No snapshot yet'
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? 'Invalid timestamp' : date.toLocaleString()
}

export default function App() {
  const { readings, health, energy, energyDemo, energyError, source, loading, error, now } = useReadings()
  const snapshotTime = readings ? Date.parse(readings.timestamp) : NaN
  const stale = source === 'api' && (!Number.isFinite(snapshotTime) || now - snapshotTime > STALE_AFTER_MS)
  const unhealthy = (readings && readings.status !== 'ok') || (health && health.status !== 'ok')
  const backendError = typeof health?.lastError === 'string' ? health.lastError : health?.lastError?.message
  const status = loading ? 'Loading' : source === 'demo' ? 'Demo data' : !readings ? 'Unavailable' : error || unhealthy ? 'Error' : stale ? 'Stale' : 'Live'
  const statusStyle = status === 'Live'
    ? 'bg-emerald-50 text-emerald-800 ring-emerald-200'
    : status === 'Demo data'
      ? 'bg-blue-50 text-blue-800 ring-blue-200'
      : status === 'Loading'
        ? 'bg-slate-100 text-slate-700 ring-slate-200'
        : 'bg-amber-50 text-amber-800 ring-amber-200'

  return (
    <div className="min-h-screen bg-[#f5f7f5]">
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

      <main className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:px-8">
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

        {source === 'demo' && (
          <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 text-sm text-blue-900" role="alert">
            <strong>Demo fixture only.</strong> The local API is unavailable. All readings and outage estimates below are illustrative, not live inverter data.
          </div>
        )}
        {source !== 'demo' && (error || unhealthy || stale) && (
          <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900" role="alert">
            <strong>{error || unhealthy ? 'Connection or backend error.' : 'Snapshot is stale.'}</strong>{' '}
            {error || backendError || (stale ? 'The latest snapshot is more than 30 seconds old.' : 'The backend reports a non-OK status.')}
            {readings && ' Last received values remain visible below.'}
          </div>
        )}
        {!loading && !readings && !error && (
          <div className="mb-6 rounded-xl border border-slate-200 bg-white px-5 py-4 text-sm text-slate-600" role="status">No readings are available yet.</div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metrics.map((metric) => (
            <MetricCard key={metric.key} metric={metric} measurement={readings ? findMeasurement(readings, metric) : undefined} loading={loading} />
          ))}
        </div>

        <EnergyPanel energy={energy} error={energyError} now={now} loading={loading} demo={energyDemo} />

        <section className="mt-8 grid gap-4 rounded-2xl border border-slate-200/80 bg-white p-6 text-sm shadow-sm sm:grid-cols-3">
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Data source</p><p className="mt-2 font-semibold text-slate-800">{source === 'demo' ? 'Development fixture' : source === 'api' ? 'Local API' : 'Not connected'}</p></div>
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Logger ID</p><p className="mt-2 break-all font-semibold text-slate-800">{readings?.loggerId ?? '—'}</p></div>
          <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400">Backend snapshot</p><p className="mt-2 font-semibold text-slate-800">{formatDate(health?.lastSnapshotAt ?? readings?.timestamp)}</p></div>
        </section>
        <p className="mt-6 text-center text-xs text-slate-400">Measurements with unknown confidence are not verified. This dashboard cannot control the inverter.</p>
      </main>
    </div>
  )
}
