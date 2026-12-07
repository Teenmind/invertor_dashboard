import type { HealthResponse, Measurement, ReadingsResponse } from './types'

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
