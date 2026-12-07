import type { Measurement } from '../api/types'
import type { MetricDefinition } from '../lib/measurements'

interface Props {
  metric: MetricDefinition
  measurement: Measurement | undefined
  loading: boolean
}

export function MetricCard({ metric, measurement, loading }: Props) {
  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm" aria-label={metric.label}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-slate-700">{metric.label}</p>
          <p className="mt-1 text-xs text-slate-400">{metric.description}</p>
        </div>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700" aria-hidden="true">⌁</span>
      </div>
      <div className="mt-8 flex items-baseline gap-2">
        {loading ? (
          <span className="loading-pulse h-10 w-28 rounded-lg bg-slate-100" aria-label="Loading" />
        ) : measurement ? (
          <>
            <span className="text-4xl font-semibold tracking-tight tabular-nums text-slate-900">{measurement.value?.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
            <span className="text-base font-medium text-slate-500">{measurement.unit}</span>
          </>
        ) : (
          <span className="text-2xl font-medium text-slate-400">Unavailable</span>
        )}
      </div>
      <div className="mt-5 min-h-5 text-xs text-slate-500">
        {measurement?.confidence.toLowerCase() === 'unknown' ? (
          <span className="rounded-full bg-amber-50 px-2.5 py-1 font-medium text-amber-800">Mapping unverified</span>
        ) : measurement ? (
          <span>Register {measurement.register} · {measurement.source}</span>
        ) : loading ? null : (
          <span>No matching quality-OK reading</span>
        )}
      </div>
    </section>
  )
}
