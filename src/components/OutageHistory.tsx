import { ErrorToast } from './ErrorToast'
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
  return <section className="ds-panel mt-5" aria-label="Completed outage sessions">
    <h2 className="ds-panel-heading text-lg font-semibold text-slate-900 dark:text-neutral-100">Completed outages</h2>
    <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">Persisted backend summaries, newest first. Energy is estimated AC delivered to the output load.</p>
    {!enabled && <p className="mt-4 text-sm text-slate-600 dark:text-neutral-300">Connect to the backend to view outage history.</p>}
    {enabled && loading && <p className="mt-4 text-sm text-slate-600 dark:text-neutral-300">Loading session history…</p>}
    {enabled && !loading && error && <ErrorToast key={error}>Session history unavailable: {error}</ErrorToast>}
    {enabled && !loading && !error && sessions.length === 0 && <p className="mt-4 text-sm text-slate-600 dark:text-neutral-300">No completed outages recorded yet.</p>}
    {enabled && !loading && !error && sessions.length > 0 && <div className="mt-4 space-y-3">
      {sessions.map((session) => <article key={session.id} className="rounded-xl border border-slate-300 bg-white p-4 text-sm dark:border-neutral-600 dark:bg-graphite-base">
        <div className="flex flex-wrap justify-between gap-2 font-medium text-slate-900 dark:text-neutral-100"><span>{date(session.startedAt)} → {date(session.endedAt)}</span><span className="font-semibold tabular-nums">{session.energyUsedWh == null ? 'Energy unavailable' : `${session.energyUsedWh.toLocaleString(undefined, { maximumFractionDigits: 1 })} Wh estimated`}</span></div>
        <p className="mt-2 text-xs text-slate-500 dark:text-neutral-400">Status: {session.estimateStatus.replaceAll('_', ' ')} · Data gaps: {session.gapCount}{session.reason ? ` · ${session.reason.replaceAll('_', ' ')}` : ''}</p>
        <GapList sessionId={session.id} gaps={session.gaps} gapCount={session.gapCount} />
      </article>)}
    </div>}
  </section>
}
