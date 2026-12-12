import { useQuery } from '@tanstack/react-query'
import { getOutageSessions } from '../api/client'

export function useOutageSessions(enabled: boolean) {
  const query = useQuery({
    queryKey: ['outage-sessions'],
    queryFn: ({ signal }) => getOutageSessions(signal),
    enabled,
    refetchInterval: 30_000,
  })

  return {
    sessions: query.data ?? [],
    error: query.error?.message ?? null,
    loading: query.isPending && enabled,
  }
}
