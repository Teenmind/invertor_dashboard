import {
  backfillResponseSchema, energySchema, gapEstimateResponseSchema, healthSchema, outageSessionsSchema, readingsSchema,
} from './schemas'
import type { GapEstimateInput, ManualBackfillInput } from './types'
import { plugSchema } from './schemas'

export async function getPlug(signal: AbortSignal) {
  return plugSchema.parse(await requestJson('/api/plug', { signal }))
}

export async function setPlugMode(mode: 'auto' | 'on' | 'off') {
  return plugSchema.parse(await requestJson('/api/plug', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ mode }),
  }))
}

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(message: string, public readonly status: number) { super(message) }
}

async function requestJson(path: string, init: RequestInit = {}): Promise<unknown> {
  const timeout = AbortSignal.timeout(10_000)
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    signal: init.signal ? AbortSignal.any([init.signal, timeout]) : timeout,
    cache: 'no-store',
    headers: { Accept: 'application/json', ...init.headers },
  })
  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null)
    const detail = body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
      ? body.error : `HTTP ${response.status}`
    throw new ApiError(`API request failed: ${detail}`, response.status)
  }
  return response.json() as Promise<unknown>
}

export async function getReadings(signal: AbortSignal) {
  return readingsSchema.parse(await requestJson('/api/readings', { signal }))
}

export async function getHealth(signal: AbortSignal) {
  return healthSchema.parse(await requestJson('/api/health', { signal }))
}

export async function getEnergy(signal: AbortSignal) {
  return energySchema.parse(await requestJson('/api/energy', { signal }))
}

export async function getOutageSessions(signal: AbortSignal) {
  const response = outageSessionsSchema.parse(await requestJson('/api/outage-sessions?limit=20', { signal }))
  return response.sessions
}

export async function postManualBackfill(input: ManualBackfillInput) {
  const response = await requestJson('/api/outage-sessions/backfill', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  return backfillResponseSchema.parse(response).manualBackfill
}

export async function postGapEstimate(input: GapEstimateInput) {
  const response = await requestJson('/api/outage-sessions/gap-estimates', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  })
  return gapEstimateResponseSchema.parse(response)
}

export function endOutage(input: { sessionId: string; endedAt: string }) {
  return requestJson('/api/outage-sessions/end', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  })
}

export function startOutage(input: { sessionId: string | null; startedAt: string; fullBatteryAtStart: boolean; averageLoadW: number; startingEnergyWh: number | null }) {
  return requestJson('/api/outage-sessions/start', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input),
  })
}
