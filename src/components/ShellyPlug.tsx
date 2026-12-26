import * as Dialog from '@radix-ui/react-dialog'
import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPlug, setPlugMode } from '../api/client'
import { POLL_INTERVAL_MS } from '../config'
import { ErrorToast } from './ErrorToast'

const queryKey = ['shelly-plug'] as const

export function ShellyPlug() {
  const [confirmOpen, setConfirmOpen] = useState(false)
  const onInput = useRef<HTMLInputElement>(null)
  const client = useQueryClient()
  const change = useMutation({
    mutationFn: setPlugMode,
    onMutate: () => client.cancelQueries({ queryKey }),
    onSuccess: status => client.setQueryData(queryKey, status),
    onSettled: () => { void client.invalidateQueries({ queryKey }) },
  })
  const query = useQuery({
    queryKey, queryFn: ({ signal }) => getPlug(signal),
    enabled: !change.isPending, refetchInterval: POLL_INTERVAL_MS,
  })
  const status = query.isError ? undefined : query.data
  return <section aria-label="Boiler" className="rounded-xl border border-slate-200 bg-white px-5 py-4 dark:border-neutral-700 dark:bg-graphite-surface">
    <div className="flex items-center gap-3">
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-200" aria-hidden="true">
        <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
          <rect x="6" y="3" width="12" height="17" rx="4" /><path d="M9 20v2m6-2v2M9 15h6"/><circle cx="12" cy="8" r="1.5" />
        </svg>
      </span>
      <div>
        <h2 className="font-semibold">Boiler</h2>
        <p className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-neutral-300">
          <span aria-hidden="true" className={`size-1.5 rounded-full ${status?.on ? 'bg-emerald-500' : 'bg-neutral-400'}`} />
          {status ? (status.on ? 'Relay on' : 'Relay off') : query.isPending ? 'Checking…' : 'Unavailable'}
        </p>
      </div>
      <span className="ml-auto text-xl font-semibold tabular-nums" aria-label={status?.powerW == null ? 'Power unavailable' : undefined}>
        {status?.powerW?.toLocaleString() ?? '—'} <span className="text-xs font-normal text-slate-500 dark:text-neutral-400">W</span>
      </span>
    </div>
    <fieldset disabled={!status || change.isPending} className="mt-4 grid grid-cols-3 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-neutral-700 dark:bg-graphite-base">
      <legend className="sr-only">Boiler mode</legend>
      {(['auto', 'on', 'off'] as const).map(mode => <label key={mode}>
        <input type="radio" name="shelly-mode" className="peer sr-only"
          ref={mode === 'on' ? onInput : undefined}
          checked={status?.mode === mode}
          onChange={() => {
            if (mode === 'on') setConfirmOpen(true)
            else change.mutate(mode)
          }} />
        <span className="grid min-h-11 cursor-pointer place-items-center rounded-lg text-sm font-medium capitalize peer-checked:bg-violet-700 peer-checked:font-bold peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-45">
          {change.isPending && change.variables === mode
            ? <><span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" /><span className="sr-only">Applying {mode}</span></>
            : mode}
        </span>
      </label>)}
    </fieldset>
    <Dialog.Root open={confirmOpen} onOpenChange={setConfirmOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-neutral-950/60" />
        <Dialog.Content onCloseAutoFocus={event => {
          event.preventDefault()
          onInput.current?.focus()
        }} className="fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 text-slate-900 shadow-2xl dark:bg-graphite-surface dark:text-neutral-100">
          <Dialog.Title className="text-xl font-semibold">Turn the boiler on?</Dialog.Title>
          <Dialog.Description className="mt-2 text-sm leading-6 text-slate-600 dark:text-neutral-300">On can use battery power during an outage. The plug timer expires if live readings stop. On resumes when readings recover. Select Off to keep it off.</Dialog.Description>
          <div className="mt-5 flex justify-end gap-2">
            <Dialog.Close asChild><button type="button" className="rounded-lg border px-4 py-2 text-sm">Cancel</button></Dialog.Close>
            <button type="button" disabled={!status || change.isPending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-neutral-200 dark:text-black"
              onClick={() => { setConfirmOpen(false); change.mutate('on') }}>Turn on</button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
    {change.isError && <ErrorToast>Boiler mode change could not be confirmed. {change.error.message}</ErrorToast>}
  </section>
}
