import type { EnergyResponse } from '../api/types'

// Illustrative UI preview only. Never substitute this for a failed live energy request.
export function createDemoEnergy(): EnergyResponse {
  const now = new Date()
  return {
    timestamp: now.toISOString(),
    grid: {
      presence: 'absent',
      voltageV: 0,
      frequencyHz: 0,
      inputPowerW: null,
      inputPowerUnavailableReason: 'no_verified_measurement',
      quality: 'ok',
      confidence: 'illustrative',
    },
    battery: { voltageV: 25.3, voltageQuality: 'ok' },
    outageSession: {
      id: 'DEMO-OUTAGE',
      startedAt: new Date(now.getTime() - 2 * 60 * 60 * 1000).toISOString(),
      endedAt: null,
      energyUsedWh: 600,
      remainingAcEnergyWh: { min: 1450, max: 1700 },
      runtimeRemainingHours: { min: 4.83, max: 5.67 },
      currentOutputPowerW: 300,
      recentOutputPowerW: 300,
      estimateStatus: 'available',
      reason: null,
      model: {
        batteryChemistry: 'LiFePO4',
        nominalVoltageV: 25.6,
        capacityAh: 100,
        nominalDcEnergyWh: 2560,
        fullPackUsableAcEnergyWh: { min: 2050, max: 2300 },
        startsFullAtConfirmedOutage: true,
        chargingDuringOutage: false,
        idlePowerW: null,
        recentLoadWindowSeconds: 300,
      },
      lastCalculatedAt: now.toISOString(),
    },
  }
}
