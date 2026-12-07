import type { OutageGap } from '../api/types'

export function gapDurationMs(gap: OutageGap): number {
  return Date.parse(gap.to) - Date.parse(gap.from)
}

export function formatGapDuration(gap: OutageGap): string {
  const seconds = Math.round(gapDurationMs(gap) / 1_000)
  if (!Number.isFinite(seconds) || seconds < 0) return 'Unknown duration'
  if (seconds < 60) return `${seconds} sec`
  if (seconds < 3_600) return `${Math.floor(seconds / 60)} min ${seconds % 60} sec`
  const hours = Math.floor(seconds / 3_600)
  return `${hours} h ${Math.floor((seconds % 3_600) / 60)} min`
}

export function parseAverageKw(value: string): number | null {
  if (value.trim() === '') return null
  const kw = Number(value)
  return Number.isFinite(kw) && kw >= 0 && kw <= 10 ? kw : null
}

export function previewGapEnergyWh(gap: OutageGap, averageKw: number): number {
  return averageKw * 1000 * gapDurationMs(gap) / 3_600_000
}

export function unresolvedGapCount(gaps: OutageGap[]): number {
  return gaps.filter((gap) => gap.energyUsedWh === null).length
}
