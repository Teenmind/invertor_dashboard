import type { ReadingsResponse } from '../api/types'

// All numbers, including registers, are illustrative and never represent hardware data.
const fixture: Omit<ReadingsResponse, 'timestamp'> = {
  status: 'ok',
  deviceCode: 258,
  loggerId: 'DEMO-LOGGER',
  measurements: [
    { name: 'SMG output voltage', register: 210, raw: 2300, value: 230, unit: 'V', confidence: 'unknown', quality: 'ok', source: 'demo-fixture' },
    { name: 'SMG output frequency', register: 211, raw: 500, value: 50, unit: 'Hz', confidence: 'unknown', quality: 'ok', source: 'demo-fixture' },
    { name: 'SMG output power', register: 213, raw: 300, value: 300, unit: 'W', confidence: 'unknown', quality: 'ok', source: 'demo-fixture' },
    { name: 'SMG battery voltage', register: 215, raw: 253, value: 25.3, unit: 'V', confidence: 'unknown', quality: 'ok', source: 'demo-fixture' },
    { name: 'SMG battery SOC', register: 214, raw: 76, value: 76, unit: '%', confidence: 'unknown', quality: 'ok', source: 'demo-fixture' },
  ],
}

export function createDemoReadings(): ReadingsResponse {
  return { ...fixture, timestamp: new Date().toISOString() }
}
