import type { z } from 'zod'
import type {
  energySchema, healthSchema, manualBackfillResultSchema,
  measurementSchema, outageGapSchema, outageSessionSchema, readingsSchema,
} from './schemas'

export type Measurement = z.infer<typeof measurementSchema>
export type ReadingsResponse = z.infer<typeof readingsSchema>
export type HealthResponse = z.infer<typeof healthSchema>
export type EnergyResponse = z.infer<typeof energySchema>
export type EstimateRange = NonNullable<EnergyResponse['outageSession']>['remainingAcEnergyWh']
export type OutageSessionSummary = z.infer<typeof outageSessionSchema>
export type OutageGap = z.infer<typeof outageGapSchema>
export type ManualBackfillResult = z.infer<typeof manualBackfillResultSchema>

export interface ManualBackfillInput {
  outageStartedAt: string
  averageLoadW: number
  fullBatteryAtStart: boolean
  note: string
}

export interface GapEstimateInput {
  sessionId: string
  from: string
  to: string
  averageLoadW: number
  note?: string
}
