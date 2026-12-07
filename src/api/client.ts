import {
  backfillResponseSchema, energySchema, healthSchema, outageSessionsSchema, readingsSchema,
} from './schemas'
import type { ManualBackfillInput } from './types'

const baseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '')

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
    throw new Error(`API request failed: ${detail}`)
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
