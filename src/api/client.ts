import type { EnergyResponse, HealthResponse, ManualBackfillInput, ManualBackfillResult, Measurement, OutageSessionSummary, ReadingsResponse } from './types'

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

async function getJson(path: string, signal: AbortSignal): Promise<unknown> {
  const response = await fetch(`${baseUrl}${path}`, {
    signal,
    headers: { Accept: 'application/json' },
    cache: 'no-store',
  })
  if (!response.ok) throw new Error(`API returned HTTP ${response.status}`)
  return response.json() as Promise<unknown>
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMeasurement(value: unknown): value is Measurement {
  return isRecord(value)
    && typeof value.name === 'string'
    && typeof value.register === 'number'
    && (typeof value.raw === 'number' || value.raw === null)
    && (typeof value.value === 'number' || value.value === null)
    && (typeof value.unit === 'string' || value.unit === null)
    && typeof value.confidence === 'string'
    && typeof value.quality === 'string'
    && typeof value.source === 'string'
}

export async function getReadings(signal: AbortSignal): Promise<ReadingsResponse> {
  const data = await getJson('/api/readings', signal)
  if (!isRecord(data)
    || typeof data.timestamp !== 'string'
    || typeof data.status !== 'string'
    || !(typeof data.deviceCode === 'number' || data.deviceCode === null)
    || !(typeof data.loggerId === 'string' || data.loggerId === null)
    || !Array.isArray(data.measurements)
    || !data.measurements.every(isMeasurement)) {
    throw new Error('Readings API returned an unexpected response')
  }
  return data as unknown as ReadingsResponse
}

export async function getHealth(signal: AbortSignal): Promise<HealthResponse> {
  const data = await getJson('/api/health', signal)
  const validError = isRecord(data) && (data.lastError === null
    || typeof data.lastError === 'string'
    || (isRecord(data.lastError)
      && typeof data.lastError.message === 'string'
      && typeof data.lastError.timestamp === 'string'))
  if (!isRecord(data)
    || typeof data.status !== 'string'
    || !(typeof data.lastSnapshotAt === 'string' || data.lastSnapshotAt === null)
    || !validError) {
    throw new Error('Health API returned an unexpected response')
  }
  return data as unknown as HealthResponse
}

const nullableNumber = (value: unknown): value is number | null => value === null || (typeof value === 'number' && Number.isFinite(value))
const nullableString = (value: unknown): value is string | null => value === null || typeof value === 'string'
const isRange = (value: unknown): boolean => isRecord(value) && nullableNumber(value.min) && nullableNumber(value.max)

export async function getEnergy(signal: AbortSignal): Promise<EnergyResponse> {
  const data = await getJson('/api/energy', signal)
  if (!isRecord(data) || !nullableString(data.timestamp) || !isRecord(data.powerFlow) || !isRecord(data.grid) || !isRecord(data.battery)) {
    throw new Error('Energy API returned an unexpected response')
  }
  const { powerFlow, grid, battery, outageSession } = data
  if (!['grid_connected', 'battery_outage', 'unknown'].includes(String(powerFlow.mode))
    || !['city_grid', 'inverter_battery', 'unknown'].includes(String(powerFlow.houseSupply))
    || !['battery_charger', 'house_inverter', 'unknown'].includes(String(powerFlow.inverterRole))
    || !nullableNumber(powerFlow.houseConsumptionW) || !nullableNumber(powerFlow.batteryChargePowerW)
    || typeof powerFlow.measurementStatus !== 'string') {
    throw new Error('Energy API returned an unexpected response')
  }
  if (!['present', 'absent', 'unknown'].includes(String(grid.presence))
    || !nullableNumber(grid.voltageV) || !nullableNumber(grid.frequencyHz) || !nullableNumber(grid.inputPowerW)
    || !nullableString(grid.inputPowerUnavailableReason) || typeof grid.quality !== 'string' || typeof grid.confidence !== 'string'
    || !nullableNumber(battery.voltageV) || typeof battery.voltageQuality !== 'string') {
    throw new Error('Energy API returned an unexpected response')
  }
  if (outageSession !== null) {
    if (!isRecord(outageSession) || !isRecord(outageSession.model)
      || typeof outageSession.id !== 'string' || typeof outageSession.startedAt !== 'string' || !nullableString(outageSession.endedAt)
      || !nullableNumber(outageSession.energyUsedWh) || !isRange(outageSession.remainingAcEnergyWh) || !isRange(outageSession.runtimeRemainingHours)
      || !nullableNumber(outageSession.currentOutputPowerW) || !nullableNumber(outageSession.recentOutputPowerW)
      || !['available', 'stale', 'insufficient_inputs', 'uncertain'].includes(String(outageSession.estimateStatus))
      || !nullableString(outageSession.reason) || !nullableString(outageSession.lastCalculatedAt)
      || !Number.isInteger(outageSession.gapCount) || (outageSession.gapCount as number) < 0) {
      throw new Error('Energy API returned an unexpected response')
    }
    const model = outageSession.model
    if (typeof model.batteryChemistry !== 'string' || typeof model.nominalVoltageV !== 'number' || typeof model.capacityAh !== 'number'
      || typeof model.nominalDcEnergyWh !== 'number' || !isRange(model.fullPackUsableAcEnergyWh)
      || typeof model.startsFullAtConfirmedOutage !== 'boolean' || typeof model.chargingDuringOutage !== 'boolean'
      || !nullableNumber(model.idlePowerW) || !nullableNumber(model.recentLoadWindowSeconds)) {
      throw new Error('Energy API returned an unexpected response')
    }
  }
  return data as unknown as EnergyResponse
}

export async function getOutageSessions(signal: AbortSignal): Promise<OutageSessionSummary[]> {
  const data = await getJson('/api/outage-sessions?limit=20', signal)
  if (!isRecord(data) || !Array.isArray(data.sessions) || !data.sessions.every((item: unknown) =>
    isRecord(item) && typeof item.id === 'string' && typeof item.startedAt === 'string'
    && nullableString(item.endedAt) && nullableNumber(item.energyUsedWh)
    && typeof item.estimateStatus === 'string' && nullableString(item.reason)
    && Number.isInteger(item.gapCount) && (item.gapCount as number) >= 0)) {
    throw new Error('Outage sessions API returned an unexpected response')
  }
  return data.sessions as OutageSessionSummary[]
}

export async function postManualBackfill(input: ManualBackfillInput): Promise<ManualBackfillResult> {
  const response = await fetch(`${baseUrl}/api/outage-sessions/backfill`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify(input),
  })
  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null)
    const detail = isRecord(data) && typeof data.error === 'string' ? data.error : `HTTP ${response.status}`
    throw new Error(`Backfill rejected: ${detail}`)
  }
  const data: unknown = await response.json()
  if (!isRecord(data) || data.applied !== true || !isRecord(data.manualBackfill)
    || typeof data.manualBackfill.outageStartedAt !== 'string'
    || typeof data.manualBackfill.coveredUntil !== 'string'
    || typeof data.manualBackfill.averageLoadW !== 'number'
    || typeof data.manualBackfill.energyUsedWh !== 'number'
    || typeof data.manualBackfill.fullBatteryAtStart !== 'boolean'
    || !nullableString(data.manualBackfill.note)
    || typeof data.manualBackfill.updatedAt !== 'string') {
    throw new Error('Backfill was accepted but the response was unexpected. Check the refreshed energy data before submitting again.')
  }
  return data.manualBackfill as unknown as ManualBackfillResult
}
