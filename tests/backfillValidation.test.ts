import { describe, expect, it } from 'vitest'
import { validateManualBackfill } from '../src/lib/backfillValidation'

const now = Date.parse('2026-12-07T19:00:00Z')
const hourAgo = new Date(now - 3_600_000).toISOString()

describe('manual backfill validation', () => {
  it('requires an explicit full-battery answer', () => {
    expect(validateManualBackfill(hourAgo, '500', null, now)).toContain('explicitly answer')
    expect(validateManualBackfill(hourAgo, '500', false, now)).toBeNull()
  })

  it('rejects future, old, and invalid load inputs', () => {
    expect(validateManualBackfill(new Date(now + 1000).toISOString(), '500', true, now)).not.toBeNull()
    expect(validateManualBackfill(new Date(now - 8 * 86_400_000).toISOString(), '500', true, now)).not.toBeNull()
    expect(validateManualBackfill(hourAgo, '10001', true, now)).not.toBeNull()
  })
})
