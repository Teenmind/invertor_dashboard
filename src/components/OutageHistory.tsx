import type { OutageSessionSummary } from '../api/types'
import { GapList } from './GapList'

interface Props {
  enabled: boolean
  sessions: OutageSessionSummary[]
  error: string | null
  loading: boolean
}

function date(value: string | null): string {
  if (!value) return 'Ongoing'
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? 'Unknown' : parsed.toLocaleString()
}

export function OutageHistory({ enabled, sessions, error, loading }: Props) {
  return <section className="mt-6 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-sm" aria-label="Completed outage sessions">
    <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Completed outages</h2>
    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Persisted backend summaries, newest first. Energy is estimated AC delivered to the output load.</p>
    {!enabled && <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Connect to the backend to view outage history.</p>}
    {enabled && loading && <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">Loading session history…</p>}
    {enabled && !loading && error && <p className="mt-4 text-sm text-amber-800 dark:text-amber-300" role="status">Session history unavailable: {error}</p>}
    {enabled && !loading && !error && sessions.length === 0 && <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">No completed outages recorded yet.</p>}
    {enabled && !loading && !error && sessions.length > 0 && <div className="mt-4 space-y-3">
      {sessions.map((session) => <article key={session.id} className="rounded-xl bg-slate-50 dark:bg-slate-800 p-4 text-sm">
        <div className="flex flex-wrap justify-between gap-2 font-medium text-slate-900 dark:text-slate-100"><span>{date(session.startedAt)} → {date(session.endedAt)}</span><span>{session.energyUsedWh == null ? 'Energy unavailable' : `${session.energyUsedWh.toLocaleString(undefined, { maximumFractionDigits: 1 })} Wh estimated`}</span></div>
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">Status: {session.estimateStatus.replaceAll('_', ' ')} · Data gaps: {session.gapCount}{session.reason ? ` · ${session.reason.replaceAll('_', ' ')}` : ''}</p>
        <GapList sessionId={session.id} gaps={session.gaps} gapCount={session.gapCount} />
      </article>)}
    </div>}
  </section>
}
