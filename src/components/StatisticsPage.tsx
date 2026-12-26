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
    <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-4xl">Statistics</h1>
    <OutageHistory enabled={source === 'api'} {...history} />
    <section className="ds-panel mt-4 text-sm" aria-label="Data source details">
      <h2 className="ds-panel-heading font-semibold">Data source details</h2>
      <div className="ds-reading-grid sm:grid-cols-3 [&>div]:bg-white [&>div]:p-4 dark:[&>div]:bg-graphite-surface">
      <div><p className="text-sm font-medium text-slate-500 dark:text-neutral-400">Data source</p><p className="mt-2 font-semibold text-slate-800 dark:text-neutral-200">{source === 'api' ? 'Local API' : 'Not connected'}</p></div>
      <div><p className="text-sm font-medium text-slate-500 dark:text-neutral-400">Logger ID</p><p className="mt-2 break-all font-semibold text-slate-800 dark:text-neutral-200">{readings?.loggerId ?? '—'}</p></div>
      <div><p className="text-sm font-medium text-slate-500 dark:text-neutral-400">Backend snapshot</p><p className="mt-2 font-semibold text-slate-800 dark:text-neutral-200">{formatDate(health?.lastSnapshotAt ?? readings?.timestamp)}</p></div>
      </div>
    </section>
  </>
}
