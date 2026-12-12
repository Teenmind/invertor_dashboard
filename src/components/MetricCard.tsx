import type { Measurement } from '../api/types'
import type { MetricDefinition } from '../lib/measurements'

interface Props {
  metric: Pick<MetricDefinition, 'label' | 'description'>
  measurement: (Pick<Measurement, 'value' | 'unit'> & Partial<Pick<Measurement, 'register' | 'source'>>) | undefined
  loading: boolean
}

export function MetricCard({ metric, measurement, loading }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200/80 dark:border-neutral-700 bg-white dark:bg-graphite-surface p-6 shadow-sm" aria-label={metric.label}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-700 dark:text-neutral-300">{metric.label}</p>
          <p className="mt-1 text-xs text-slate-400 dark:text-neutral-400">{metric.description}</p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-100 dark:bg-graphite-raised text-neutral-600 dark:text-neutral-300" aria-hidden="true">⌁</span>
      </div>
      <div className="mt-8 flex items-baseline gap-2">
        {loading ? (
          <span className="loading-pulse h-10 w-28 rounded-lg bg-slate-100 dark:bg-graphite-raised" aria-label="Loading" />
        ) : measurement ? (
          <>
            <span className="text-4xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-neutral-100">{measurement.value?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            <span className="text-base font-medium text-slate-500 dark:text-neutral-400">{measurement.unit}</span>
          </>
        ) : (
          <span className="text-2xl font-medium text-slate-400 dark:text-neutral-400">Unavailable</span>
        )}
      </div>
      <div className="mt-5 min-h-5 text-xs text-slate-500 dark:text-neutral-400">
        {measurement?.register != null ? (
          <span>Register {measurement.register} · {measurement.source}</span>
        ) : loading || measurement ? null : (
          <span>No matching quality-OK reading</span>
        )}
      </div>
    </section>
  )
}
