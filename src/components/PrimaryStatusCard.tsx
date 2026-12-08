import type { EnergyResponse } from '../api/types'
import { getOverviewStatus } from '../lib/overviewStatus'

interface Props { energy: EnergyResponse | null; now: number; loading: boolean; error: string | null }

export function PrimaryStatusCard({ energy, now, loading, error }: Props) {
  const status = getOverviewStatus(energy, now, loading, error)
  return <section className="mb-6 rounded-2xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-graphite-surface p-6 shadow-sm sm:p-8" aria-label="Current power and battery runtime" role="status">
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-neutral-400">Current power</p>
    <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-4xl">{status.title}</p>
    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-neutral-300">{status.detail}</p>
    {status.kind === 'battery' && <p className="mt-3 text-xs text-slate-500 dark:text-neutral-400">
      {status.loadW === null ? 'Recent output load unavailable.' : `Recent output load: ${status.loadW.toLocaleString(undefined, { maximumFractionDigits: 0 })} W.`}
      {status.uncertain && ' Estimate has additional uncertainty.'}
    </p>}
  </section>
}
