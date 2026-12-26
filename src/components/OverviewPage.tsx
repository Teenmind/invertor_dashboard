import { getOverviewStatus } from '../lib/overviewStatus'
import type { EnergyResponse, ReadingsResponse } from '../api/types'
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
  const values = Object.fromEntries(metrics.map(metric => [
    metric.key, readings ? findMeasurement(readings, metric)?.value : null,
  ]))
  return <>
    <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
      <h1 className="text-3xl font-semibold tracking-tight">Power flow</h1>
      <p className="text-xs text-slate-500 dark:text-neutral-400">Last reading <time dateTime={readings?.timestamp}>{formatDate(readings?.timestamp)}</time></p>
    </div>
    <PrimaryStatusCard status={status} />
    {!loading && !readings && !error && <div className="mb-6 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-graphite-surface px-5 py-4 text-sm text-slate-600 dark:text-neutral-300" role="status">No readings are available yet.</div>}
    <div className="mt-4 grid gap-3 md:grid-cols-3" aria-busy={loading || energyLoading}>
      <MetricCard title="Grid" readings={[
        { label: 'Voltage', value: energy?.grid.voltageV, unit: 'V' },
        { label: 'Frequency', value: energy?.grid.frequencyHz, unit: 'Hz' },
      ]} />
      <MetricCard title="Battery" readings={[
        { label: 'Voltage', value: values.batteryVoltage, unit: 'V' },
        { label: 'Charging power', value: energy?.powerFlow.batteryChargePowerW, unit: 'W' },
      ]} />
      <MetricCard title="Output" readings={[
        { label: 'AC voltage', value: values.outputVoltage, unit: 'V' },
        { label: 'Inverter output', value: values.outputPower, unit: 'W' },
      ]} />
      <ShellyPlug />
    </div>
  </>
}
