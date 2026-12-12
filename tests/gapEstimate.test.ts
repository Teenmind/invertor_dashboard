import { describe, expect, it } from 'vitest'
import { energySchema, outageSessionSchema } from '../src/api/schemas'
import { formatGapDuration, parseAverageKw, previewGapEnergyWh, unresolvedGapCount } from '../src/lib/gapEstimate'

const gap = {
  from: '2026-12-07T20:34:00.000Z', to: '2026-12-07T20:38:00.000Z',
  reason: 'sample_gap', source: null, averageLoadW: null, energyUsedWh: null,
  note: null, updatedAt: null,
}

describe('outage gap repair', () => {
  it('retains recorded gaps from active and completed API responses', () => {
    const active = energySchema.safeParse({
      timestamp: '2026-12-07T20:38:00.000Z',
      powerFlow: { mode: 'battery_outage', houseSupply: 'inverter_battery', inverterRole: 'house_inverter', houseConsumptionW: null, batteryChargePowerW: null, measurementStatus: 'not_measured' },
      grid: { presence: 'absent', voltageV: 0, frequencyHz: 0, inputPowerW: null, inputPowerUnavailableReason: null, quality: 'ok', confidence: 'unknown' },
      battery: { voltageV: 26, voltageQuality: 'ok' },
      outageSession: { id: 's1', startedAt: gap.from, endedAt: null, energyUsedWh: 0, remainingAcEnergyWh: { min: null, max: null }, runtimeRemainingHours: { min: null, max: null }, currentOutputPowerW: null, recentOutputPowerW: null, estimateStatus: 'uncertain', reason: 'sample_gap', model: { batteryChemistry: 'LiFePO4', nominalVoltageV: 25.6, capacityAh: 100, nominalDcEnergyWh: 2560, fullPackUsableAcEnergyWh: { min: 2050, max: 2300 }, startsFullAtConfirmedOutage: true, chargingDuringOutage: false, idlePowerW: null, recentLoadWindowSeconds: 300 }, lastCalculatedAt: gap.to, gapCount: 1, gaps: [gap] },
    })
    expect(active.success && active.data.outageSession?.gaps).toEqual([gap])
    expect(outageSessionSchema.parse({ id: 's1', startedAt: gap.from, endedAt: gap.to, energyUsedWh: 0, estimateStatus: 'uncertain', reason: 'sample_gap', gapCount: 1, gaps: [gap] }).gaps).toEqual([gap])
  })

  it('converts cloud Load kW to the backend average W and previews Wh', () => {
    expect(parseAverageKw('0.181')).toBe(0.181)
    expect(previewGapEnergyWh(gap, 0.181)).toBeCloseTo(12.067)
    expect(formatGapDuration(gap)).toBe('4 min 0 sec')
    expect(parseAverageKw('')).toBeNull()
    expect(parseAverageKw('-0.257')).toBeNull()
    expect(parseAverageKw('10.1')).toBeNull()
  })

  it('counts unresolved gaps separately from historical gap count', () => {
    expect(unresolvedGapCount([gap, { ...gap, energyUsedWh: 0, source: 'manual_cloud_estimate' }])).toBe(1)
  })
})
