import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { endOutage } from '../api/client'

export function EndOutage({ sessionId }: { sessionId: string }) {
  const [time, setTime] = useState('')
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: endOutage,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['energy'] })
      void client.invalidateQueries({ queryKey: ['outage-sessions'] })
    },
  })
  return <details className="mt-4">
    <summary className="cursor-pointer">End outage manually</summary>
    <form className="mt-2 flex flex-wrap items-center gap-3" onSubmit={event => {
      event.preventDefault()
      save.mutate({ sessionId, endedAt: new Date(time).toISOString() })
    }}>
      <label>Power restored (local time) <input required type="datetime-local" value={time} onChange={e => setTime(e.target.value)} /></label>
      <button type="submit" disabled={save.isPending || save.isSuccess}>Save end time</button>
      {save.error && <span role="alert">{save.error.message}</span>}
    </form>
  </details>
}
