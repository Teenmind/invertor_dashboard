import { describe, expect, it } from 'vitest'
import { energySchema } from '../src/api/schemas'
import { getEnergyViewModel } from '../src/lib/energyViewModel'
import { getOverviewStatus } from '../src/lib/overviewStatus'

const now = Date.parse('2026-12-07T19:00:00Z')
const energy = energySchema.parse({
  timestamp: new Date(now).toISOString(),
  powerFlow: { mode: 'battery_outage', houseSupply: 'inverter_battery', inverterRole: 'house_inverter', houseConsumptionW: null, batteryChargePowerW: null, measurementStatus: 'not_measured' },
  grid: { presence: 'absent', voltageV: 0, frequencyHz: null, inputPowerW: null, inputPowerUnavailableReason: 'no_verified_measurement', quality: 'ok', confidence: 'verified', presenceConfidence: 'verified' },
  battery: { voltageV: 25, voltageQuality: 'ok' },
  outageSession: {
    id: 'session-1', startedAt: new Date(now - 60_000).toISOString(), endedAt: null,
    energyUsedWh: 10, remainingAcEnergyWh: { min: 100, max: 120 },
    runtimeRemainingHours: { min: 1, max: 2 }, currentOutputPowerW: 50,
    recentOutputPowerW: 50, estimateStatus: 'available', reason: null,
    model: { batteryChemistry: 'AGM', nominalVoltageV: 24, capacityAh: 100, nominalDcEnergyWh: 2400, fullPackUsableAcEnergyWh: { min: 100, max: 120 }, startsFullAtConfirmedOutage: true, chargingDuringOutage: false, idlePowerW: null, recentLoadWindowSeconds: 30 },
    lastCalculatedAt: new Date(now).toISOString(), gapCount: 0, gaps: [],
  },
})

describe('energy visibility', () => {
  it('shows an estimate only while both the snapshot and calculation are fresh', () => {
    expect(getEnergyViewModel(energy, now).showEstimate).toBe(true)
    expect(getEnergyViewModel(energy, now + 31_000).showEstimate).toBe(false)
    expect(getEnergyViewModel({ ...energy, outageSession: { ...energy.outageSession!, lastCalculatedAt: null } }, now).showEstimate).toBe(false)
  })

  it('rejects a malformed outage range at the API boundary', () => {
    expect(energySchema.safeParse({ ...energy, outageSession: { ...energy.outageSession!, remainingAcEnergyWh: { min: '100', max: 120 } } }).success).toBe(false)
  })
})

describe('overview power status', () => {
  it('prioritizes backend runtime during a fresh battery outage', () => {
    expect(getOverviewStatus(energy, now, false, null)).toMatchObject({
      kind: 'battery', title: '1–2 h left', loadW: 50,
    })
  })

  it('shows city-grid supply instead of a battery runtime', () => {
    const gridEnergy = {
      ...energy,
      powerFlow: { ...energy.powerFlow, mode: 'grid_connected' as const, houseSupply: 'city_grid' as const },
      grid: { ...energy.grid, presence: 'present' as const },
      outageSession: null,
    }
    expect(getOverviewStatus(gridEnergy, now, false, null)).toMatchObject({ kind: 'grid', title: 'On city grid' })
  })

  it('withholds runtime when the calculation or snapshot is stale', () => {
    expect(getOverviewStatus(energy, now + 31_000, false, null).kind).toBe('unavailable')
    expect(getOverviewStatus({ ...energy, outageSession: { ...energy.outageSession!, lastCalculatedAt: null } }, now, false, null).title).toBe('Battery runtime unavailable')
  })
})
