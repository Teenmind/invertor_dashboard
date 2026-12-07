export function validateManualBackfill(
  startedAt: string, averageLoadW: string, fullBattery: boolean | null, now: number,
): string | null {
  const time = Date.parse(startedAt)
  if (!Number.isFinite(time) || time >= now || now - time > 7 * 24 * 60 * 60 * 1000) {
    return 'Enter a local outage start time within the past seven days.'
  }
  const load = Number(averageLoadW)
  if (!Number.isFinite(load) || load <= 0 || load > 10_000 || fullBattery === null) {
    return 'Enter an average load above 0 and at most 10,000 W, and explicitly answer the battery question.'
  }
  return null
}
