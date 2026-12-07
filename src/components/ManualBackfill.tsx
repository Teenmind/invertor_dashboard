import { useState, type FormEvent } from 'react'
import { postManualBackfill } from '../api/client'
import type { EnergyResponse, ManualBackfillResult } from '../api/types'

interface Props { energy: EnergyResponse | null }

function date(value: string): string {
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? value : parsed.toLocaleString()
}

export function ManualBackfill({ energy }: Props) {
  const [startedAt, setStartedAt] = useState('')
  const [averageLoadW, setAverageLoadW] = useState('')
  const [fullBattery, setFullBattery] = useState<boolean | null>(null)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<ManualBackfillResult | null>(null)
  const allowed = energy?.grid.presence === 'absent' && energy.outageSession !== null && energy.outageSession.endedAt === null

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setResult(null)
    const time = Date.parse(startedAt)
    const load = Number(averageLoadW)
    if (!Number.isFinite(time) || time >= Date.now() || Date.now() - time > 7 * 24 * 60 * 60 * 1000) {
      setError('Enter a local outage start time within the past seven days.')
      return
    }
    if (!Number.isFinite(load) || load <= 0 || load > 10_000 || fullBattery === null) {
      setError('Enter an average load above 0 and at most 10,000 W, and explicitly answer the battery question.')
      return
    }
    setSubmitting(true)
    try {
      setResult(await postManualBackfill({ outageStartedAt: new Date(time).toISOString(), averageLoadW: load, fullBatteryAtStart: fullBattery, note: note.trim() }))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Backfill could not be saved.')
    } finally {
      setSubmitting(false)
    }
  }

  return <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm" aria-label="Manual outage backfill">
    <h2 className="text-lg font-semibold text-slate-900">Unobserved outage time</h2>
    <p className="mt-1 text-sm leading-6 text-slate-600">If the backend started after an outage began, estimate energy used before its first observation. This is a manual estimate, not a meter reading. A new submission replaces the previous manual interval; it does not add it again.</p>
    {!allowed && <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">Available only during a backend-confirmed active outage. No backfill can be submitted right now.</p>}
    {allowed && <form onSubmit={(event) => { void submit(event) }} className="mt-5 grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-medium text-slate-700">Outage began (local time)
        <input type="datetime-local" required value={startedAt} onChange={(event) => setStartedAt(event.target.value)} className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" />
      </label>
      <label className="text-sm font-medium text-slate-700">Estimated average load (W)
        <input type="number" required min="0.01" max="10000" step="any" value={averageLoadW} onChange={(event) => setAverageLoadW(event.target.value)} className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" />
      </label>
      <fieldset className="sm:col-span-2">
        <legend className="text-sm font-medium text-slate-700">Was the battery full when the outage began?</legend>
        <div className="mt-2 flex gap-6 text-sm text-slate-700">
          <label className="flex items-center gap-2"><input type="radio" name="fullBatteryAtStart" checked={fullBattery === true} onChange={() => setFullBattery(true)} />Yes</label>
          <label className="flex items-center gap-2"><input type="radio" name="fullBatteryAtStart" checked={fullBattery === false} onChange={() => setFullBattery(false)} />No / not sure</label>
        </div>
        <p className="mt-2 text-xs text-slate-500">If not full or unknown, the backend records estimated usage but cannot calculate remaining energy or runtime.</p>
      </fieldset>
      <label className="text-sm font-medium text-slate-700 sm:col-span-2">Basis for this estimate (optional)
        <textarea maxLength={500} rows={2} value={note} onChange={(event) => setNote(event.target.value)} className="mt-2 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900" placeholder="For example, typical apartment load" />
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={submitting || fullBattery === null} className="rounded-lg bg-emerald-700 px-4 py-2 font-semibold text-white hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50">{submitting ? 'Saving estimate…' : 'Save manual estimate'}</button>
      </div>
    </form>}
    {error && <p className="mt-4 text-sm text-amber-800" role="alert">{error}</p>}
    {result && <p className="mt-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900" role="status">Manual estimate saved: {result.energyUsedWh.toLocaleString(undefined, { maximumFractionDigits: 1 })} Wh from {date(result.outageStartedAt)} to {date(result.coveredUntil)} at {result.averageLoadW} W. {result.fullBatteryAtStart ? 'Full battery confirmed.' : 'Starting battery energy unknown; remaining estimates stay unavailable.'} The live projection will refresh automatically.</p>}
  </section>
}
