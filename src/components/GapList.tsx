import type { OutageGap } from '../api/types'
import { formatGapDuration, unresolvedGapCount } from '../lib/gapEstimate'
import { GapEstimateDialog } from './GapEstimateDialog'

interface Props { sessionId: string; gaps: OutageGap[]; gapCount: number }

function time(value: string): string {
  return new Date(value).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export function GapList({ sessionId, gaps, gapCount }: Props) {
  if (gaps.length === 0) return gapCount > 0
    ? <p className="mt-4 text-xs text-slate-500 dark:text-neutral-400">{gapCount} historical data gap(s); exact intervals are unavailable for manual estimation.</p>
    : null

  const unresolved = unresolvedGapCount(gaps)
  return <section className="mt-5 border-t border-slate-200 dark:border-neutral-700 pt-5" aria-label="Missing outage data">
    <h3 className="text-sm font-semibold text-slate-900 dark:text-neutral-100">Missing data · {unresolved === 0 ? 'All gaps estimated' : unresolved === 1 ? '1 gap needs an estimate' : `${unresolved} gaps need estimates`}</h3>
    <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">Recorded gaps were not measured. Filling them may restore the energy projection if the starting battery energy is known.</p>
    <div className="mt-3 space-y-2">
      {gaps.map((gap) => <div key={`${gap.from}-${gap.to}`} className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-graphite-raised p-3 text-sm">
        <div>
          <p className="font-medium text-slate-900 dark:text-neutral-100">{new Date(gap.from).toLocaleDateString()} · {time(gap.from)}–{time(gap.to)} <span className="font-normal text-slate-500 dark:text-neutral-400">({formatGapDuration(gap)})</span></p>
          <p className="mt-1 text-xs text-slate-600 dark:text-neutral-300">{gap.energyUsedWh === null ? 'Not estimated' : `Estimated ${gap.energyUsedWh.toLocaleString(undefined, { maximumFractionDigits: 1 })} Wh${gap.averageLoadW === null ? '' : ` from ${gap.averageLoadW.toLocaleString(undefined, { maximumFractionDigits: 1 })} W average`}`}</p>
        </div>
        <GapEstimateDialog sessionId={sessionId} gap={gap} />
      </div>)}
    </div>
  </section>
}
