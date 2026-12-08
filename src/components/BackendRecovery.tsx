import { useState } from 'react'

interface Props {
  error: string
}

export function BackendRecovery({ error }: Props) {
  const [starting, setStarting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function startBackend() {
    setStarting(true)
    setMessage(null)
    try {
      const response = await fetch('/__dev/backend/start', {
        method: 'POST',
        headers: { 'X-Dev-Action': 'start-backend' },
      })
      const result: unknown = await response.json()
      const detail = typeof result === 'object' && result !== null && 'message' in result && typeof result.message === 'string'
        ? result.message : `Backend start returned HTTP ${response.status}`
      setMessage(response.ok ? `${detail} The dashboard will reconnect automatically.` : detail)
    } catch (cause) {
      setMessage(cause instanceof Error ? cause.message : 'Could not contact the local development server.')
    } finally {
      setStarting(false)
    }
  }

  return <section className="mb-6 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 px-5 py-5 text-sm text-amber-950 dark:text-amber-100" aria-label="Backend connection">
    <h2 className="font-semibold">Backend is unavailable</h2>
    <p className="mt-1">{error} No demo readings are being substituted.</p>
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button type="button" onClick={() => { void startBackend() }} disabled={starting}
        className="rounded-lg bg-amber-900 px-4 py-2 font-semibold text-white hover:bg-amber-800 disabled:cursor-wait disabled:opacity-60">
        {starting ? 'Starting backend…' : 'Start local backend'}
      </button>
      <span className="text-xs text-amber-900 dark:text-amber-200">Development only · launches the sibling backend on this computer</span>
    </div>
    {message && <p className="mt-3" role="status">{message}</p>}
  </section>
}
