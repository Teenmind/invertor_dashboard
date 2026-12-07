import { useMutation, useQueryClient } from '@tanstack/react-query'
import { ApiError, postGapEstimate } from '../api/client'

export function useGapEstimate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: postGapEstimate,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['energy'] })
      void queryClient.invalidateQueries({ queryKey: ['outage-sessions'] })
    },
    onError: (error) => {
      if (error instanceof ApiError && (error.status === 404 || error.status === 409)) {
        void queryClient.invalidateQueries({ queryKey: ['energy'] })
        void queryClient.invalidateQueries({ queryKey: ['outage-sessions'] })
      }
    },
  })
}
