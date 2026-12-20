import type { EnergyResponse } from '../api/types'
import { getEnergyViewModel } from './energyViewModel'

export type OverviewStatus =
  | { kind: 'loading' | 'unknown' | 'unavailable'; title: string; detail: string }
  | { kind: 'grid'; title: string; detail: string }
  | { kind: 'battery'; title: string; detail: string; loadW: number | null; uncertain: boolean }

function hours(value: number): string {
  return value.toLocaleString(undefined, { maximumFractionDigits: 1 })
}

function formatTimeToFull(range: EnergyResponse['battery']['estimatedHoursToFull']) {
  if (range?.min == null || range.max == null || range.min < 0 || range.max < range.min) return 'Unavailable'
  const minutes = (hours: number) => Math.ceil(hours * 60).toLocaleString()
  const min = minutes(range.min)
  const max = minutes(range.max)
  return min === max ? `${max} min` : `${min}–${max} min`
}

export function getOverviewStatus(energy: EnergyResponse | null, now: number, loading: boolean, error: string | null): OverviewStatus {
  if (!energy) {
    return loading
      ? { kind: 'loading', title: 'Checking power source', detail: 'Waiting for the backend energy snapshot.' }
      : { kind: 'unavailable', title: 'Power source unavailable', detail: error ? 'The energy API is unavailable.' : 'No energy snapshot is available yet.' }
  }

  const view = getEnergyViewModel(energy, now)
  if (view.stale || error) {
    return { kind: 'unavailable', title: 'Power source unavailable', detail: 'The latest energy information is not fresh enough to show a runtime or grid status.' }
  }

  if (energy.powerFlow.mode === 'grid_connected' && energy.powerFlow.houseSupply === 'city_grid' && energy.grid.presence !== 'absent') {
    const eta = formatTimeToFull(energy.battery.estimatedHoursToFull)
    if (eta !== 'Unavailable') {
      return { kind: 'grid', title: `${eta} to full`, detail: 'On city grid. Estimated at the current charging rate.' }
    }
    const { batteryChargePowerW: watts, batteryChargeCurrentA: amps } = energy.powerFlow
    if ((watts ?? 0) > 0 || (amps ?? 0) > 0) {
      return { kind: 'grid', title: 'Battery charging', detail: 'On city grid. Time to full is not available yet.' }
    }
    return { kind: 'grid', title: 'On city grid', detail: watts === 0 || amps === 0
      ? 'No battery charging detected.' : 'Battery charging readings are unavailable.' }
  }

  if (energy.powerFlow.mode === 'battery_outage' && energy.powerFlow.houseSupply === 'inverter_battery' && view.session && !view.session.endedAt) {
    const { min, max } = view.session.runtimeRemainingHours
    if (view.showEstimate && min !== null && max !== null) {
      const upperBoundOnly = view.session.startingAcEnergyWh?.min === 0 && min === 0 && max > 0
      return {
        kind: 'battery', title: upperBoundOnly ? `Up to ${hours(max)} h left` : min === max ? `${hours(min)} h left` : `${hours(min)}–${hours(max)} h left`,
        detail: upperBoundOnly ? 'Starting charge was unknown. This is the upper estimate at the recent load.' : 'Estimated battery runtime at the recent output load.',
        loadW: view.session.recentOutputPowerW,
        uncertain: view.session.estimateStatus === 'uncertain',
      }
    }
    return { kind: 'unavailable', title: 'Battery runtime unavailable', detail: 'The backend cannot provide a fresh runtime estimate for this outage.' }
  }

  return { kind: 'unknown', title: 'Power source unknown', detail: 'The backend has not confirmed city-grid or battery supply.' }
}
