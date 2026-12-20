export function validateManualBackfill(
  startedAt: string, averageLoadW: string, fullBattery: boolean | null, now: number,
): string | null {
  const time = Date.parse(startedAt)
  if (!Number.isFinite(time) || time > now) {
    return 'Enter a local outage start time that is not in the future.'
  }
  const load = Number(averageLoadW)
  if (!Number.isFinite(load) || load <= 0 || load > 10_000 || fullBattery === null) {
    return 'Enter an average load above 0 and at most 10,000 W, and explicitly answer the battery question.'
  }
  return null
}
