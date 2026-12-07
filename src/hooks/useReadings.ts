import { useEffect, useState } from 'react'
import { getEnergy, getHealth, getReadings } from '../api/client'
import type { EnergyResponse, HealthResponse, ReadingsResponse } from '../api/types'
import { createDemoReadings } from '../fixtures/readings'

export const POLL_INTERVAL_MS = 3_000
export const STALE_AFTER_MS = 30_000

export interface ReadingState {
  readings: ReadingsResponse | null
  health: HealthResponse | null
  energy: EnergyResponse | null
  energyError: string | null
  source: 'api' | 'demo' | null
  loading: boolean
  error: string | null
  now: number
}

export function useReadings(): ReadingState {
  const [state, setState] = useState<ReadingState>({
    readings: null, health: null, energy: null, energyError: null, source: null, loading: true, error: null, now: Date.now(),
  })

  useEffect(() => {
    let active = true
    let controller: AbortController | null = null
    let inFlight = false

    const refresh = async () => {
      if (inFlight) return
      inFlight = true
      controller = new AbortController()
      try {
        const [readingsResult, healthResult, energyResult] = await Promise.allSettled([
          getReadings(controller.signal),
          getHealth(controller.signal),
          getEnergy(controller.signal),
        ])
        if (!active) return
        if (readingsResult.status === 'rejected') throw readingsResult.reason
        const health = healthResult.status === 'fulfilled' ? healthResult.value : null
        const healthError = healthResult.status === 'rejected'
          ? healthResult.reason instanceof Error ? healthResult.reason.message : 'Health API unavailable'
          : null
        setState((previous) => ({
          ...previous, readings: readingsResult.value, health,
          energy: energyResult.status === 'fulfilled' ? energyResult.value : null,
          energyError: energyResult.status === 'rejected' ? energyResult.reason instanceof Error ? energyResult.reason.message : 'Energy API unavailable' : null,
          source: 'api', loading: false, error: healthError, now: Date.now(),
        }))
      } catch (error) {
        if (!active) return
        const message = error instanceof Error ? error.message : 'Unable to contact the API'
        setState((previous) => {
          if (import.meta.env.DEV && previous.source !== 'api') {
            return { ...previous, readings: createDemoReadings(), health: null, energy: null, energyError: null, source: 'demo', loading: false, error: message, now: Date.now() }
          }
          return { ...previous, energy: null, energyError: null, loading: false, error: message, now: Date.now() }
        })
      } finally {
        inFlight = false
      }
    }

    void refresh()
    const poll = setInterval(() => { void refresh() }, POLL_INTERVAL_MS)
    const clock = setInterval(() => setState((previous) => ({ ...previous, now: Date.now() })), 1_000)
    return () => {
      active = false
      controller?.abort()
      clearInterval(poll)
      clearInterval(clock)
    }
  }, [])

  return state
}
