import { useMutation, useQueryClient } from '@tanstack/react-query'
import { startOutage } from '../api/client'
import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import type { EnergyResponse } from '../api/types'

interface Props { energy: EnergyResponse | null; energyError: string | null }

const field = 'mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2 dark:border-neutral-600 dark:bg-graphite-raised disabled:opacity-50'

export function ManualBackfill({ energy, energyError }: Props) {
  const [open, setOpen] = useState(false)
  const [full, setFull] = useState(true)
  const client = useQueryClient()
  const start = useMutation({ mutationFn: startOutage, onSuccess: () => {
    void client.invalidateQueries({ queryKey: ['energy'] })
    void client.invalidateQueries({ queryKey: ['outage-sessions'] })
    setOpen(false)
  } })

  return <Dialog.Root open={open} onOpenChange={next => {
    if (start.isPending) return
    setOpen(next)
    if (next) { setFull(true); start.reset() }
  }}>
    <Dialog.Trigger asChild>
      <button type="button" aria-label="Edit outage" title="Edit outage" className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-neutral-300 transition-colors hover:border-violet-300 hover:bg-violet-50 dark:hover:bg-violet-900/50 hover:text-violet-800 dark:hover:text-violet-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 dark:focus-visible:outline-violet-300">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L9 17l-4 1 1-4 10.5-10.5Z" />
        </svg>
      </button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-neutral-950/60" />
      <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white dark:bg-graphite-surface p-6 shadow-2xl focus:outline-none sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <Dialog.Title className="text-xl font-semibold text-slate-900 dark:text-neutral-100">Edit outage</Dialog.Title>
          <Dialog.Close asChild>
            <button type="button" aria-label="Close outage dialog" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-700 hover:text-slate-900 dark:hover:text-neutral-100 focus-visible:outline-2 focus-visible:outline-violet-700 dark:focus-visible:outline-violet-300">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </Dialog.Close>
        </div>
        <Dialog.Description className="mt-2 text-sm">An open outage ends when the new one starts.</Dialog.Description>
        <form className="mt-5 grid gap-4 text-sm" onSubmit={event => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          start.mutate({
            sessionId: energy?.outageSession?.id ?? null,
            startedAt: new Date(String(data.get('start'))).toISOString(),
            averageLoadW: Number(data.get('load')),
            fullBatteryAtStart: full,
            startingEnergyWh: full ? null : Number(data.get('capacity')),
          })
        }}>
          <label>Outage started (local time)<input name="start" type="datetime-local" required className={field} /></label>
          <label>Estimated average usage (W)<input name="load" type="number" min="0" max="10000" step="any" required className={field} />
            <span className="text-xs">Average load before the first recorded reading.</span>
          </label>
          <label className="flex items-center gap-2"><input type="checkbox" checked={full} onChange={event => setFull(event.target.checked)} />Battery was full at the start</label>
          <label>Estimated usable battery energy at start (Wh)<input name="capacity" type="number" min="0" step="any" required={!full} disabled={full} className={field} /></label>
          {start.error && <p role="alert">{start.error.message}</p>}
          {(!energy || energyError) && <p role="status">Waiting for outage data before saving.</p>}
          <button disabled={!energy || !!energyError || start.isPending} className="justify-self-end rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white disabled:opacity-50">{start.isPending ? 'Saving?' : 'Save outage'}</button>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
