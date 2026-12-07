import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getEnergy, getHealth, getReadings } from '../api/client'
import { POLL_INTERVAL_MS } from '../config'

export function useReadings() {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), 1_000)
    return () => clearInterval(clock)
  }, [])

  const readingsQuery = useQuery({
    queryKey: ['readings'], queryFn: ({ signal }) => getReadings(signal),
    refetchInterval: POLL_INTERVAL_MS,
  })
  const healthQuery = useQuery({
    queryKey: ['health'], queryFn: ({ signal }) => getHealth(signal),
    refetchInterval: POLL_INTERVAL_MS,
  })
  const energyQuery = useQuery({
    queryKey: ['energy'], queryFn: ({ signal }) => getEnergy(signal),
    refetchInterval: POLL_INTERVAL_MS,
  })

  return {
    readings: readingsQuery.data ?? null,
    health: healthQuery.data ?? null,
    energy: energyQuery.data ?? null,
    energyLoading: energyQuery.isPending,
    source: readingsQuery.data ? 'api' as const : null,
    loading: readingsQuery.isPending,
    error: readingsQuery.error?.message ?? healthQuery.error?.message ?? null,
    energyError: energyQuery.error?.message ?? null,
    now,
  }
}
