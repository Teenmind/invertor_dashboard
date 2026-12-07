import { useEffect, useState } from 'react'
import { getOutageSessions } from '../api/client'
import type { OutageSessionSummary } from '../api/types'

export function useOutageSessions(enabled: boolean) {
  const [sessions, setSessions] = useState<OutageSessionSummary[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!enabled) return
    let active = true
    const controller = new AbortController()
    setLoading(true)
    async function refresh() {
      try {
        const result = await getOutageSessions(controller.signal)
        if (!active) return
        setSessions(result)
        setError(null)
      } catch (cause) {
        if (!active) return
        setSessions([])
        setError(cause instanceof Error ? cause.message : 'Session history unavailable')
      } finally {
        if (active) setLoading(false)
      }
    }
    void refresh()
    const timer = setInterval(() => { void refresh() }, 30_000)
    return () => { active = false; controller.abort(); clearInterval(timer) }
  }, [enabled])

  return { sessions, error, loading }
}
