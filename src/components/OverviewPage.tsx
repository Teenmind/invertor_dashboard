import { getOverviewStatus } from '../lib/overviewStatus'
import type { EnergyResponse, ReadingsResponse } from '../api/types'
import { POLL_INTERVAL_MS } from '../config'
import { findMeasurement, metrics } from '../lib/measurements'
import { formatDate } from '../lib/format'
import { MetricCard } from './MetricCard'
import { PrimaryStatusCard } from './PrimaryStatusCard'
import { ShellyPlug } from './ShellyPlug'

interface Props {
  readings: ReadingsResponse | null
  energy: EnergyResponse | null
  energyLoading: boolean
  energyError: string | null
  now: number
  loading: boolean
  error: string | null
}

export function OverviewPage({ readings, energy, energyLoading, energyError, now, loading, error }: Props) {
  const status = getOverviewStatus(energy, now, energyLoading, energyError)
  return <>
    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 dark:text-neutral-400">System overview</p>
        <h1 className="text-3xl font-semibold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-4xl">Your inverter at a glance</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500 dark:text-neutral-400">Current power source, estimated battery runtime, and key inverter readings.</p>
      </div>
      <div className="text-sm text-slate-500 dark:text-neutral-400 sm:text-right">
        <p className="font-medium text-slate-700 dark:text-neutral-300">Snapshot time</p>
        <time dateTime={readings?.timestamp}>{formatDate(readings?.timestamp)}</time>
        <p className="mt-1 text-xs text-slate-400 dark:text-neutral-400">Automatically checks every {POLL_INTERVAL_MS / 1000} seconds</p>
      </div>
    </div>
    <PrimaryStatusCard status={status} />
    {!loading && !readings && !error && <div className="mb-6 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-graphite-surface px-5 py-4 text-sm text-slate-600 dark:text-neutral-300" role="status">No readings are available yet.</div>}
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {metrics.map((metric) => status.kind === 'grid' && metric.key === 'outputPower'
        ? <MetricCard key={metric.key} metric={{ label: 'Charging power', description: 'Battery charger' }}
            measurement={energy?.powerFlow.batteryChargePowerW == null ? undefined : { value: energy.powerFlow.batteryChargePowerW, unit: 'W' }} loading={false} />
        : <MetricCard key={metric.key} metric={metric} measurement={readings ? findMeasurement(readings, metric) : undefined} loading={loading} />)}
    </div>
    <ShellyPlug />
  </>
}
