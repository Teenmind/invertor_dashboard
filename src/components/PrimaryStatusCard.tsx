import type { EnergyResponse } from '../api/types'
import { getOverviewStatus } from '../lib/overviewStatus'

interface Props { energy: EnergyResponse | null; now: number; loading: boolean; error: string | null }

export function PrimaryStatusCard({ energy, now, loading, error }: Props) {
  const status = getOverviewStatus(energy, now, loading, error)
  const onGrid = status.kind === 'grid'
  return <section className={`mb-6 rounded-2xl border p-6 shadow-sm sm:p-8 ${onGrid ? 'border-emerald-200 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'}`} aria-label="Current power and battery runtime" role="status">
    <p className={`text-xs font-semibold uppercase tracking-[0.18em] ${onGrid ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'}`}>Current power</p>
    <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 sm:text-4xl">{status.title}</p>
    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{status.detail}</p>
    {status.kind === 'battery' && <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
      {status.loadW === null ? 'Recent output load unavailable.' : `Recent output load: ${status.loadW.toLocaleString(undefined, { maximumFractionDigits: 0 })} W.`}
      {status.uncertain && ' Estimate has additional uncertainty.'}
    </p>}
  </section>
}
