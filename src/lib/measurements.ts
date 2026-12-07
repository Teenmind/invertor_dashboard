import type { Measurement, ReadingsResponse } from '../api/types'

export interface MetricDefinition {
  key: string
  label: string
  description: string
  expectedUnit: string
  terms: string[]
}

export const metrics: MetricDefinition[] = [
  { key: 'outputVoltage', label: 'Output voltage', description: 'AC output', expectedUnit: 'V', terms: ['output', 'voltage'] },
  { key: 'outputFrequency', label: 'Output frequency', description: 'AC output', expectedUnit: 'Hz', terms: ['output', 'frequency'] },
  { key: 'outputPower', label: 'Output power', description: 'AC output', expectedUnit: 'W', terms: ['output', 'power'] },
  { key: 'batteryVoltage', label: 'Battery voltage', description: 'Battery', expectedUnit: 'V', terms: ['battery', 'voltage'] },
  { key: 'batterySoc', label: 'Battery SOC', description: 'State of charge', expectedUnit: '%', terms: ['battery', 'soc'] },
]

export function findMeasurement(readings: ReadingsResponse, metric: MetricDefinition): Measurement | undefined {
  const matches = readings.measurements.filter((measurement) => {
    const name = measurement.name.toLowerCase().replace(/state of charge/g, 'soc')
    return metric.terms.every((term) => name.includes(term))
      && measurement.unit?.toLowerCase() === metric.expectedUnit.toLowerCase()
      && measurement.quality.toLowerCase() === 'ok'
      && measurement.value !== null
      && Number.isFinite(measurement.value)
  })
  return matches.find((measurement) => measurement.name.toLowerCase().startsWith('smg ')) ?? matches[0]
}
