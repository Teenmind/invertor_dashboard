import { EndOutage } from './EndOutage'
import { useState, type FormEvent } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import type { EnergyResponse } from '../api/types'
import { STALE_AFTER_MS } from '../config'
import { useManualBackfill } from '../hooks/useManualBackfill'
import { validateManualBackfill } from '../lib/backfillValidation'

interface Props { energy: EnergyResponse | null; now: number; energyError: string | null }

function date(value: string): string {
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString()
}

export function ManualBackfill({ energy, now, energyError }: Props) {
  const [open, setOpen] = useState(false)
  const [action, setAction] = useState('backfill')
  const session = energy?.outageSession
  const [startedAt, setStartedAt] = useState('')
  const [averageLoadW, setAverageLoadW] = useState('')
  const [fullBattery, setFullBattery] = useState<boolean | null>(null)
  const [note, setNote] = useState('')
  const [validationError, setValidationError] = useState<string | null>(null)
  const backfill = useManualBackfill()
  const energyTime = energy?.timestamp ? Date.parse(energy.timestamp) : NaN
  const fresh = Number.isFinite(energyTime) && now - energyTime <= STALE_AFTER_MS
  const allowed = !energyError && fresh && energy?.grid.presence === 'absent' && energy.outageSession !== null && energy.outageSession.endedAt === null

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    backfill.reset()
    setValidationError(null)
    const validationError = validateManualBackfill(startedAt, averageLoadW, fullBattery, Date.now())
    if (validationError) { setValidationError(validationError); return }
    if (!allowed || fullBattery === null) { setValidationError('A fresh confirmed outage is required.'); return }
    try {
      await backfill.mutateAsync({ outageStartedAt: new Date(startedAt).toISOString(), averageLoadW: Number(averageLoadW), fullBatteryAtStart: fullBattery, note: note.trim() })
    } catch {
      // The mutation exposes its error for rendering below.
    }
  }

  return <Dialog.Root open={open} onOpenChange={next => { setOpen(next); if (next) setAction('backfill') }}>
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
        {session && !session.endedAt && <label className="mt-4 block text-sm font-medium text-slate-700 dark:text-neutral-300">Correction
          <select className="mt-2 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-graphite-raised px-3 py-2 text-slate-900 dark:text-neutral-100" value={action} onChange={event => setAction(event.target.value)}>
            <option value="backfill">Estimate time before monitoring began</option>
            <option value="end">End outage manually</option>
          </select>
        </label>}
        {action === 'end' && session && !session.endedAt ? <>
          <Dialog.Description className="mt-2 text-sm leading-6 text-slate-600 dark:text-neutral-300">Enter when power returned. Readings after that time will be excluded from this outage.</Dialog.Description>
          <EndOutage key={session.id} sessionId={session.id} onSaved={() => setOpen(false)} />
        </> : <>
        <Dialog.Description className="mt-2 text-sm leading-6 text-slate-600 dark:text-neutral-300">If the backend started after an outage began, estimate energy used before its first observation. This is a manual estimate, not a meter reading. A new submission replaces the previous manual interval; it does not add it again.</Dialog.Description>
    {!allowed && <p className="mt-4 rounded-lg bg-slate-50 dark:bg-graphite-raised p-3 text-sm text-slate-600 dark:text-neutral-300">Available only during a fresh, backend-confirmed active outage. No backfill can be submitted right now.</p>}
    {allowed && <form onSubmit={(event) => { void submit(event) }} className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-slate-700 dark:text-neutral-300">Outage began (local time)
        <input type="datetime-local" required value={startedAt} onChange={(event) => setStartedAt(event.target.value)} className="mt-2 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-graphite-raised px-3 py-2 text-slate-900 dark:text-neutral-100" />
      </label>
      <label className="text-sm font-medium text-slate-700 dark:text-neutral-300">Estimated average load (W)
        <input type="number" required min="0.01" max="10000" step="any" value={averageLoadW} onChange={(event) => setAverageLoadW(event.target.value)} className="mt-2 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-graphite-raised px-3 py-2 text-slate-900 dark:text-neutral-100" />
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-medium text-slate-700 dark:text-neutral-300">Was the battery full when the outage began?</legend>
        <div className="mt-2 flex gap-6 text-sm text-slate-700 dark:text-neutral-300">
          <label className="flex items-center gap-2"><input type="radio" name="fullBatteryAtStart" checked={fullBattery === true} onChange={() => setFullBattery(true)} className="accent-violet-700 dark:accent-violet-400" />Yes</label>
          <label className="flex items-center gap-2"><input type="radio" name="fullBatteryAtStart" checked={fullBattery === false} onChange={() => setFullBattery(false)} className="accent-violet-700 dark:accent-violet-400" />No / not sure</label>
        </div>
        <p className="mt-2 text-xs text-slate-500 dark:text-neutral-400">If not full or unknown, the backend records estimated usage but cannot calculate remaining energy or runtime.</p>
      </fieldset>
      <label className="text-sm font-medium text-slate-700 dark:text-neutral-300 sm:col-span-2">Basis for this estimate (optional)
        <textarea maxLength={500} rows={2} value={note} onChange={(event) => setNote(event.target.value)} className="mt-2 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-graphite-raised px-3 py-2 text-slate-900 dark:text-neutral-100" placeholder="For example, typical apartment load" />
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={backfill.isPending || fullBattery === null} className="rounded-lg bg-violet-700 px-4 py-2 font-semibold text-white hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-50">{backfill.isPending ? 'Saving estimate…' : 'Save manual estimate'}</button>
      </div>
    </form>}
    {(validationError || backfill.error) && <p className="mt-4 text-sm text-amber-800 dark:text-amber-300" role="alert">{validationError ?? backfill.error?.message}</p>}
    {backfill.data && <p className="mt-4 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 p-3 text-sm text-emerald-900 dark:text-emerald-100" role="status">Manual estimate saved: {backfill.data.energyUsedWh.toLocaleString(undefined, { maximumFractionDigits: 1 })} Wh from {date(backfill.data.outageStartedAt)} to {date(backfill.data.coveredUntil)} at {backfill.data.averageLoadW} W. {backfill.data.fullBatteryAtStart ? 'Full battery confirmed.' : 'Starting battery energy unknown; remaining estimates stay unavailable.'} The live projection will refresh shortly.</p>}
        </>}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
}
