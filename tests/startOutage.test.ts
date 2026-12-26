import { afterEach, expect, it, vi } from 'vitest'
import { startOutage } from '../src/api/client'

afterEach(() => {
  vi.unstubAllGlobals()
})

it('sends the active outage ID and partial battery charge to the start endpoint', async () => {
  const input = {
    sessionId: 'active-outage',
    startedAt: '2026-12-07T18:00:00.000Z',
    averageLoadW: 500,
    fullBatteryAtStart: false,
    startingEnergyWh: 1200,
  }
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
    Response.json({ sessionId: 'new-outage', startedAt: input.startedAt }),
  )
  vi.stubGlobal('fetch', fetchMock)

  await startOutage(input)

  const [url, request] = fetchMock.mock.calls[0]
  expect(url).toMatch(/\/api\/outage-sessions\/start$/)
  expect(request?.method).toBe('POST')
  expect(JSON.parse(String(request?.body))).toEqual(input)
})
