import type { EnergyResponse, EstimateRange } from '../api/types'
import { getEnergyViewModel } from '../lib/energyViewModel'
import { ManualBackfill } from './ManualBackfill'
import { GapList } from './GapList'

interface Props {
  energy: EnergyResponse | null
  error: string | null
  now: number
  loading: boolean
}

function number(value: number | null | undefined, digits = 1): string {
  return value === null || value === undefined || !Number.isFinite(value)
    ? 'Unavailable'
    : value.toLocaleString(undefined, { maximumFractionDigits: digits })
}

function range(value: EstimateRange | undefined, unit: string, digits = 1, upperBoundOnly = false): string {
  if (value?.min === null || value?.max === null || value?.min === undefined || value?.max === undefined) return 'Unavailable'
  if (upperBoundOnly && value.min === 0 && value.max > 0) return `Up to ${number(value.max, digits)} ${unit}`
  return `${number(value.min, digits)}–${number(value.max, digits)} ${unit}`
}

function date(value: string | null | undefined): string {
  if (!value) return 'Unavailable'
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? 'Unavailable' : parsed.toLocaleString()
}

function reasonText(reason: string | null | undefined): string {
  if (!reason) return 'The backend has not supplied a reason.'
  const known: Record<string, string> = {
    no_verified_measurement: 'No verified grid-power measurement is available.',
    outage_transition_not_observed: 'The outage start was not observed, so the starting battery energy is unknown.',
  }
  return known[reason] ?? reason.replaceAll('_', ' ')
}

function Value({ label, value, note, highlight = false }: { label: string; value: string; note?: string; highlight?: boolean }) {
  return <div className={`rounded-xl p-4 ${highlight ? 'bg-neutral-100 dark:bg-graphite-raised ring-1 ring-neutral-200 dark:ring-neutral-700' : 'bg-slate-50 dark:bg-graphite-raised'}`}>
    <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-neutral-400">{label}</p>
    <p className="mt-2 text-xl font-semibold tabular-nums text-slate-900 dark:text-neutral-100">{value}</p>
    {note && <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-neutral-400">{note}</p>}
  </div>
}

export function EnergyPanel({ energy, error, now, loading }: Props) {
  const { stale, grid, session, gridReadable, batteryReadable, presence, presenceConfirmed, showEstimate } = getEnergyViewModel(energy, now)

  return <section aria-label="Grid and outage energy">
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-600 dark:text-neutral-400">Grid and outage</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900 dark:text-neutral-100 sm:text-4xl">Energy outlook</h1>
      </div>
      <p className="text-xs text-slate-500 dark:text-neutral-400">Energy update: {date(energy?.timestamp)}</p>
    </div>

    {!energy && <div className="mb-4 rounded-xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-graphite-surface p-5 text-sm text-slate-600 dark:text-neutral-300" role="status">
      {loading ? 'Loading energy data…' : error ? `Energy API unavailable: ${error}. The fields below remain unavailable until the backend serves /api/energy.` : 'No live energy data is available.'}
    </div>}
    {energy && <>
      {(stale || error) && <p className="mb-4 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 p-4 text-sm text-amber-900 dark:text-amber-200" role="status">
        {stale ? 'Energy data is stale. Grid state and projections are withheld until fresh data arrives.' : `Energy refresh failed: ${error}. Last received values are shown with their original timestamp.`}
      </p>}
    </>}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-graphite-surface p-6 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-neutral-100">Battery and outage</h2>
            <ManualBackfill energy={energy} energyError={error} />
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">Battery voltage is observed; it is not a capacity gauge.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Value label="Estimated runtime remaining" value={showEstimate ? range(session?.runtimeRemainingHours, 'h', 2, session?.startingAcEnergyWh?.min === 0) : 'Unavailable'} highlight />
            <Value label="Immediate runtime remaining" value={!stale && !error ? range(session?.immediateRuntimeRemainingHours, 'h', 2, session?.startingAcEnergyWh?.min === 0) : 'Unavailable'} note="At the latest snapshot load." />
            <Value label="Estimated usable AC energy remaining" value={showEstimate ? range(session?.remainingAcEnergyWh, 'Wh', 0, session?.startingAcEnergyWh?.min === 0) : 'Unavailable'} />
            <Value label="Outage session" value={session ? session.endedAt ? 'Ended' : 'In progress' : 'None recorded'} note={session ? `Started ${date(session.startedAt)}` : 'No confirmed outage session is available.'} />
            {!stale && energy?.powerFlow.mode === 'grid_connected' && energy.powerFlow.houseSupply === 'city_grid' && presence !== 'absent' && <>
              <Value label="Battery charging current" value={energy.powerFlow.batteryChargeCurrentA == null ? 'Unavailable' : `${number(energy.powerFlow.batteryChargeCurrentA)} A`} />
              <Value label="Battery charging power" value={energy.powerFlow.batteryChargePowerW == null ? 'Unavailable' : `${number(energy.powerFlow.batteryChargePowerW, 0)} W`} note="Only shown if the backend has a verified measurement." />
            </>}
            <Value label="Battery voltage" value={!batteryReadable ? 'Unavailable' : `${number(energy?.battery.voltageV)}${energy?.battery.voltageV == null ? '' : ' V'}`} note={`Quality: ${energy?.battery.voltageQuality ?? 'unavailable'}`} />
            <Value label="Estimated AC energy delivered this outage" value={stale ? 'Unavailable' : `${number(session?.energyUsedWh, 0)}${session?.energyUsedWh == null ? '' : ' Wh'}`} />
            <Value label="Current output load" value={stale ? 'Unavailable' : `${number(session?.currentOutputPowerW, 0)}${session?.currentOutputPowerW == null ? '' : ' W'}`} note="Output load is not grid input power." />
            <Value label="Recent output load" value={stale ? 'Unavailable' : `${number(session?.recentOutputPowerW, 0)}${session?.recentOutputPowerW == null ? '' : ' W'}`} note={session?.model.recentLoadWindowSeconds == null ? 'Runtime load window unavailable.' : `Runtime projection uses a ${session.model.recentLoadWindowSeconds}-second load window.`} />
          </div>
          {session && <div className="mt-4 text-xs leading-5 text-slate-600 dark:text-neutral-300">
            <p>Estimate status: {session.estimateStatus.replaceAll('_', ' ')} · Calculated: {date(session.lastCalculatedAt)}</p>
            {session.reason && <p>Reason: {reasonText(session.reason)}</p>}
            <p className="mt-2">Model: {session.model.capacityAh} Ah {session.model.batteryChemistry} at {session.model.nominalVoltageV} V; full-pack usable AC estimate {range(session.model.fullPackUsableAcEnergyWh, 'Wh', 0)}. Assumes a full pack at confirmed outage start and no charging during outage. {session.model.idlePowerW == null ? 'Idle draw is not calibrated and may shorten runtime.' : `Modeled idle draw: ${number(session.model.idlePowerW)} W.`}</p>
          </div>}
          {session && <GapList sessionId={session.id} gaps={session.gaps} gapCount={session.gapCount} />}
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-graphite-surface p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-neutral-100">Configured power path</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">A reported path, not a measurement of whole-house watts. Inverter output power on the System overview tab is not total house consumption while grid-connected.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Value label="Operating mode" value={stale ? 'Unknown' : energy?.powerFlow.mode.replaceAll('_', ' ') ?? 'Unknown'} />
            <Value label="House supplied by" value={stale ? 'Unknown' : energy?.powerFlow.houseSupply.replaceAll('_', ' ') ?? 'Unknown'} />
            <Value label="Inverter role" value={stale ? 'Unknown' : energy?.powerFlow.inverterRole.replaceAll('_', ' ') ?? 'Unknown'} />
            <Value label="Measurement status" value={energy?.powerFlow.measurementStatus.replaceAll('_', ' ') ?? 'Unavailable'} />
            <Value label="House consumption" value={stale || energy?.powerFlow.houseConsumptionW == null ? 'Unavailable' : `${number(energy.powerFlow.houseConsumptionW, 0)} W`} note="Only shown if the backend has a verified measurement." />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-graphite-surface p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-neutral-100">City / grid input</h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-neutral-400">Presence depends on validated backend evidence.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Value label="Grid presence" value={presence === 'present' ? presenceConfirmed ? 'Present' : 'Reported present' : presence === 'absent' ? presenceConfirmed ? 'Absent' : 'Reported absent' : 'Unknown'} note={presence === 'unknown' ? 'No usable grid-presence evidence.' : presenceConfirmed ? 'Confirmed by backend evidence.' : grid?.presenceReason ? `Reported by backend: ${reasonText(grid.presenceReason)}.` : 'Reported by backend.'} />
            <Value label="Input voltage" value={!gridReadable ? 'Unavailable' : `${number(grid?.voltageV)}${grid?.voltageV == null ? '' : ' V'}`} />
            <Value label="Input frequency" value={!gridReadable ? 'Unavailable' : `${number(grid?.frequencyHz)}${grid?.frequencyHz == null ? '' : ' Hz'}`} />
            <Value label="Grid input power" value={stale ? 'Unavailable' : `${number(grid?.inputPowerW)}${grid?.inputPowerW == null ? '' : ' W'}`} note={grid?.inputPowerW == null ? reasonText(grid?.inputPowerUnavailableReason) : 'Verified grid input power; not inverter output load.'} />
          </div>
          <p className="mt-4 text-xs text-slate-500 dark:text-neutral-400">Source quality: {grid?.quality ?? 'unavailable'}</p>
        </div>

      </div>
  </section>
}
