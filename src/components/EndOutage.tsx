import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { endOutage } from '../api/client'

export function EndOutage({ sessionId, onSaved }: { sessionId: string; onSaved: () => void }) {
  const [time, setTime] = useState('')
  const client = useQueryClient()
  const save = useMutation({
    mutationFn: endOutage,
    onSuccess: () => {
      void client.invalidateQueries({ queryKey: ['energy'] })
      void client.invalidateQueries({ queryKey: ['outage-sessions'] })
      onSaved()
    },
  })
  return <form className="mt-5 grid gap-4" onSubmit={event => {
      event.preventDefault()
      save.mutate({ sessionId, endedAt: new Date(time).toISOString() })
    }}>
      <label className="text-sm font-medium text-slate-700 dark:text-neutral-300">Power restored (local time) <input className="mt-2 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-graphite-raised px-3 py-2 text-slate-900 dark:text-neutral-100" required type="datetime-local" value={time} onChange={e => setTime(e.target.value)} /></label>
      <button className="justify-self-start rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50" type="submit" disabled={!time || save.isPending || save.isSuccess}>{save.isPending ? 'Saving...' : 'Save end time'}</button>
      {save.error && <span className="text-sm text-amber-800 dark:text-amber-300" role="alert">{save.error.message}</span>}
  </form>
}
