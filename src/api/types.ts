export interface Measurement {
  name: string
  register: number
  raw: number | null
  value: number | null
  unit: string | null
  confidence: string
  quality: string
  source: string
}

export interface ReadingsResponse {
  timestamp: string
  status: string
  deviceCode: number | null
  loggerId: string | null
  measurements: Measurement[]
}

export interface HealthResponse {
  status: string
  lastSnapshotAt: string | null
  lastError: string | { message: string; timestamp: string } | null
}

export interface EstimateRange {
  min: number | null
  max: number | null
}

export interface EnergyResponse {
  timestamp: string | null
  powerFlow: {
    mode: 'grid_connected' | 'battery_outage' | 'unknown'
    houseSupply: 'city_grid' | 'inverter_battery' | 'unknown'
    inverterRole: 'battery_charger' | 'house_inverter' | 'unknown'
    houseConsumptionW: number | null
    batteryChargePowerW: number | null
    measurementStatus: string
  }
  grid: {
    presence: 'present' | 'absent' | 'unknown'
    presenceConfidence?: string
    presenceReason?: string
    voltageV: number | null
    frequencyHz: number | null
    inputPowerW: number | null
    inputPowerUnavailableReason: string | null
    quality: string
    confidence: string
  }
  battery: {
    voltageV: number | null
    voltageQuality: string
  }
  outageSession: null | {
    id: string
    startedAt: string
    endedAt: string | null
    energyUsedWh: number | null
    remainingAcEnergyWh: EstimateRange
    runtimeRemainingHours: EstimateRange
    currentOutputPowerW: number | null
    recentOutputPowerW: number | null
    estimateStatus: 'available' | 'stale' | 'insufficient_inputs' | 'uncertain'
    reason: string | null
    model: {
      batteryChemistry: string
      nominalVoltageV: number
      capacityAh: number
      nominalDcEnergyWh: number
      fullPackUsableAcEnergyWh: EstimateRange
      startsFullAtConfirmedOutage: boolean
      chargingDuringOutage: boolean
      idlePowerW: number | null
      recentLoadWindowSeconds: number | null
    }
    lastCalculatedAt: string | null
    gapCount: number
  }
}

export interface OutageSessionSummary {
  id: string
  startedAt: string
  endedAt: string | null
  energyUsedWh: number | null
  estimateStatus: string
  reason: string | null
  gapCount: number
}

export interface ManualBackfillInput {
  outageStartedAt: string
  averageLoadW: number
  fullBatteryAtStart: boolean
  note: string
}

export interface ManualBackfillResult {
  outageStartedAt: string
  coveredUntil: string
  averageLoadW: number
  energyUsedWh: number
  fullBatteryAtStart: boolean
  note: string | null
  updatedAt: string
}
