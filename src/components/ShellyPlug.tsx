import * as Dialog from '@radix-ui/react-dialog'
import { useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPlug, setPlugMode } from '../api/client'
import { POLL_INTERVAL_MS } from '../config'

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
  return <section aria-label="Boiler" className="mt-4 w-full max-w-xs rounded-xl border border-slate-200 bg-white p-4 dark:border-neutral-700 dark:bg-graphite-surface">
    <div className="flex flex-wrap items-baseline justify-between gap-2">
      <h2 className="text-sm font-semibold">Boiler</h2>
      <span className="text-xs text-slate-500 dark:text-neutral-400">{status
        ? `Relay ${status.on ? 'on' : 'off'} · ${status.powerW == null ? 'Watts unavailable' : status.powerW + ' W'}`
        : query.isPending ? 'Checking…' : 'Unavailable'}</span>
    </div>
    <fieldset disabled={!status || change.isPending} className="mt-3 grid grid-cols-3 rounded-lg bg-slate-100 p-1 dark:bg-neutral-800">
      <legend className="sr-only">Boiler mode</legend>
      {(['auto', 'on', 'off'] as const).map(mode => <label key={mode}>
        <input type="radio" name="shelly-mode" className="peer sr-only"
          ref={mode === 'on' ? onInput : undefined}
          checked={status?.mode === mode}
          onChange={() => {
            if (mode === 'on') setConfirmOpen(true)
            else change.mutate(mode)
          }} />
        <span className="block cursor-pointer rounded-md py-1.5 text-center text-sm font-medium capitalize peer-checked:bg-white peer-checked:shadow-sm peer-focus-visible:outline-2 peer-disabled:cursor-not-allowed peer-disabled:opacity-45 dark:peer-checked:bg-neutral-600">{mode}</span>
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
    {change.isPending && <p className="mt-2 text-xs" role="status">Updating mode…</p>}
    {change.isError && <p className="mt-2 text-xs" role="alert">Mode change could not be confirmed.</p>}
  </section>
}
