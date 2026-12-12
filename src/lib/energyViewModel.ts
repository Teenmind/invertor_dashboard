import type { EnergyResponse } from '../api/types'
import { STALE_AFTER_MS } from '../config'

export function getEnergyViewModel(energy: EnergyResponse | null, now: number) {
  const timestamp = energy?.timestamp ? Date.parse(energy.timestamp) : NaN
  const stale = !!energy && (!Number.isFinite(timestamp) || now - timestamp > STALE_AFTER_MS)
  const grid = energy?.grid
  const session = energy?.outageSession
  const gridReadable = grid?.quality.toLowerCase() === 'ok' && !stale
  const batteryReadable = energy?.battery.voltageQuality.toLowerCase() === 'ok' && !stale
  const presence = gridReadable ? grid?.presence : 'unknown'
  const presenceConfirmed = grid?.presenceConfidence === 'verified' && grid?.confidence !== 'unknown'
  const estimateUsable = !!session && !stale && (session.estimateStatus === 'available' || session.estimateStatus === 'uncertain')
  const estimateTime = session?.lastCalculatedAt ? Date.parse(session.lastCalculatedAt) : NaN
  const calculationStale = !!session && (!Number.isFinite(estimateTime) || now - estimateTime > STALE_AFTER_MS)
  const showEstimate = estimateUsable && !calculationStale && !session?.endedAt
  return { stale, grid, session, gridReadable, batteryReadable, presence, presenceConfirmed, showEstimate }
}
