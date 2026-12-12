import { useMutation, useQueryClient } from '@tanstack/react-query'
import { postManualBackfill } from '../api/client'

export function useManualBackfill() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: postManualBackfill,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['energy'] })
      void queryClient.invalidateQueries({ queryKey: ['outage-sessions'] })
    },
  })
}
