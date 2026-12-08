import { useState, type FormEvent } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import type { OutageGap } from '../api/types'
import { useGapEstimate } from '../hooks/useGapEstimate'
import { formatGapDuration, parseAverageKw, previewGapEnergyWh } from '../lib/gapEstimate'

interface Props { sessionId: string; gap: OutageGap }

function localTime(value: string): string {
  return new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'medium' })
}

export function GapEstimateDialog({ sessionId, gap }: Props) {
  const [open, setOpen] = useState(false)
  const [averageKw, setAverageKw] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const mutation = useGapEstimate()
  const parsedKw = parseAverageKw(averageKw)
  const estimated = gap.energyUsedWh !== null

  function changeOpen(next: boolean) {
    if (next) {
      setAverageKw(gap.averageLoadW === null ? '' : String(gap.averageLoadW / 1000))
      setValidationError(null)
      mutation.reset()
    }
    setOpen(next)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)
    if (parsedKw === null) { setValidationError('Enter an average Load from 0 to 10 kW.'); return }
    try {
      await mutation.mutateAsync({ sessionId, from: gap.from, to: gap.to, averageLoadW: parsedKw * 1000, note: gap.note ?? undefined })
    } catch {
      // The mutation error is displayed below.
    }
  }

  return <Dialog.Root open={open} onOpenChange={changeOpen}>
    <Dialog.Trigger asChild>
      <button type="button" className="shrink-0 rounded-lg border border-violet-300 dark:border-violet-700 bg-white dark:bg-graphite-surface px-3 py-2 text-xs font-semibold text-violet-800 dark:text-violet-200 hover:bg-violet-50 dark:hover:bg-violet-900/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 dark:focus-visible:outline-violet-300">
        {estimated ? 'Edit estimate' : 'Estimate gap'}
      </button>
    </Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-50 bg-neutral-950/60" />
      <Dialog.Content className="fixed left-1/2 top-1/2 z-50 max-h-[calc(100vh-2rem)] w-[calc(100vw-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-white dark:bg-graphite-surface p-6 shadow-2xl focus:outline-none sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <Dialog.Title className="text-xl font-semibold text-slate-900 dark:text-neutral-100">{estimated ? 'Edit missing-data estimate' : 'Estimate missing outage data'}</Dialog.Title>
          <Dialog.Close asChild>
            <button type="button" aria-label="Close gap estimate dialog" className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-violet-700 dark:focus-visible:outline-violet-300">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="h-5 w-5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
            </button>
          </Dialog.Close>
        </div>
        <Dialog.Description className="mt-2 text-sm leading-6 text-slate-600 dark:text-neutral-300">Use the pink <strong>Load</strong> line in SmartESS to estimate this missing interval. Do not use the Battery line.</Dialog.Description>
        <div className="mt-5 rounded-xl bg-slate-50 dark:bg-graphite-raised p-4 text-sm text-slate-700 dark:text-neutral-300">
          <p className="font-semibold text-slate-900 dark:text-neutral-100">Missing interval · {formatGapDuration(gap)}</p>
          <p className="mt-1">{localTime(gap.from)} → {localTime(gap.to)}</p>
        </div>
        <form onSubmit={(event) => { void submit(event) }} className="mt-5 space-y-4">
          <label className="block text-sm font-medium text-slate-700 dark:text-neutral-300">Average Load during this interval (kW)
            <input type="number" required min="0" max="10" step="any" inputMode="decimal" value={averageKw} onChange={(event) => setAverageKw(event.target.value)} placeholder="e.g. 0.181" className="mt-2 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-graphite-raised px-3 py-2 text-slate-900 dark:text-neutral-100" />
          </label>
          <p className="text-xs leading-5 text-slate-500 dark:text-neutral-400">Average a few chart points; 0.181 kW is 181 W. Zero is valid if the load was off.</p>
          <div className="rounded-xl border border-neutral-200 dark:border-neutral-700 bg-neutral-100 dark:bg-graphite-raised p-4 text-sm text-neutral-900 dark:text-neutral-100" aria-live="polite">
            Estimated energy for this gap: <strong>{parsedKw === null ? '—' : `${previewGapEnergyWh(gap, parsedKw).toLocaleString(undefined, { maximumFractionDigits: 1 })} Wh`}</strong>
          </div>
          <p className="text-xs leading-5 text-slate-500 dark:text-neutral-400">This is an estimate, not a measurement. Saving again replaces the previous estimate.</p>
          {(validationError || mutation.error) && <p role="alert" className="text-sm text-amber-800 dark:text-amber-300">{validationError ?? mutation.error?.message}</p>}
          {mutation.data && <p role="status" className="text-sm text-emerald-800 dark:text-emerald-300">Saved. Estimated energy: {mutation.data.gap.energyUsedWh?.toLocaleString(undefined, { maximumFractionDigits: 1 })} Wh.</p>}
          <div className="flex justify-end gap-3">
            <Dialog.Close asChild><button type="button" className="rounded-lg border border-slate-300 dark:border-neutral-600 px-4 py-2 text-sm font-medium text-slate-700 dark:text-neutral-300 hover:bg-slate-50 dark:hover:bg-neutral-700">Close</button></Dialog.Close>
            <button type="submit" disabled={parsedKw === null || mutation.isPending} className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50">{mutation.isPending ? 'Saving…' : estimated ? 'Replace estimate' : 'Save estimate'}</button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
