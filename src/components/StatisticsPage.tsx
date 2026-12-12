import type { HealthResponse, OutageSessionSummary, ReadingsResponse } from '../api/types'
import { formatDate } from '../lib/format'
import { OutageHistory } from './OutageHistory'

interface Props {
  source: 'api' | null
  readings: ReadingsResponse | null
  health: HealthResponse | null
  history: { sessions: OutageSessionSummary[]; error: string | null; loading: boolean }
}

export function StatisticsPage({ source, readings, health, history }: Props) {
  return <>
    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 dark:text-neutral-400">Data and charts</p>
    <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-4xl">Statistics</h1>
    <OutageHistory enabled={source === 'api'} {...history} />
    <section className="mt-6 grid gap-4 rounded-2xl border border-slate-200/80 dark:border-neutral-700 bg-white dark:bg-graphite-surface p-6 text-sm shadow-sm sm:grid-cols-3" aria-label="Data source details">
      <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-neutral-400">Data source</p><p className="mt-2 font-semibold text-slate-800 dark:text-neutral-200">{source === 'api' ? 'Local API' : 'Not connected'}</p></div>
      <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-neutral-400">Logger ID</p><p className="mt-2 break-all font-semibold text-slate-800 dark:text-neutral-200">{readings?.loggerId ?? '—'}</p></div>
      <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-neutral-400">Backend snapshot</p><p className="mt-2 font-semibold text-slate-800 dark:text-neutral-200">{formatDate(health?.lastSnapshotAt ?? readings?.timestamp)}</p></div>
    </section>
  </>
}
