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
    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-emerald-700 dark:text-emerald-300">Data and charts</p>
    <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">Statistics</h1>
    <OutageHistory enabled={source === 'api'} {...history} />
    <section className="mt-6 grid gap-4 rounded-2xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 text-sm shadow-sm sm:grid-cols-3" aria-label="Data source details">
      <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-400">Data source</p><p className="mt-2 font-semibold text-slate-800 dark:text-slate-200">{source === 'api' ? 'Local API' : 'Not connected'}</p></div>
      <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-400">Logger ID</p><p className="mt-2 break-all font-semibold text-slate-800 dark:text-slate-200">{readings?.loggerId ?? '—'}</p></div>
      <div><p className="text-xs font-medium uppercase tracking-wide text-slate-400 dark:text-slate-400">Backend snapshot</p><p className="mt-2 font-semibold text-slate-800 dark:text-slate-200">{formatDate(health?.lastSnapshotAt ?? readings?.timestamp)}</p></div>
    </section>
  </>
}
