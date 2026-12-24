import { z } from 'zod'

const nullableNumber = z.number().finite().nullable()
export const plugSchema = z.object({
  mode: z.enum(['auto', 'on', 'off']), on: z.boolean(), powerW: nullableNumber,
})
const rangeSchema = z.object({ min: nullableNumber, max: nullableNumber })
export const outageGapSchema = z.object({
  from: z.string(), to: z.string(), reason: z.string(), source: z.string().nullable(),
  averageLoadW: nullableNumber, energyUsedWh: nullableNumber,
  note: z.string().nullable(), updatedAt: z.string().nullable(),
})

export const measurementSchema = z.object({
  name: z.string(), register: z.number(), raw: nullableNumber, value: nullableNumber,
  unit: z.string().nullable(), confidence: z.string(), quality: z.string(), source: z.string(),
})

export const readingsSchema = z.object({
  timestamp: z.string(), status: z.string(), deviceCode: z.number().nullable(),
  loggerId: z.string().nullable(), measurements: z.array(measurementSchema),
})

export const healthSchema = z.object({
  status: z.string(), lastSnapshotAt: z.string().nullable(),
  lastError: z.union([z.string(), z.object({ message: z.string(), timestamp: z.string() })]).nullable(),
})

export const energySchema = z.object({
  timestamp: z.string().nullable(),
  powerFlow: z.object({
    mode: z.enum(['grid_connected', 'battery_outage', 'unknown']),
    houseSupply: z.enum(['city_grid', 'inverter_battery', 'unknown']),
    inverterRole: z.enum(['battery_charger', 'house_inverter', 'unknown']),
    houseConsumptionW: nullableNumber, batteryChargePowerW: nullableNumber,
    batteryChargeCurrentA: nullableNumber.optional(),
    measurementStatus: z.string(),
  }),
  grid: z.object({
    presence: z.enum(['present', 'absent', 'unknown']),
    presenceConfidence: z.string().optional(), presenceReason: z.string().optional(),
    voltageV: nullableNumber, frequencyHz: nullableNumber, inputPowerW: nullableNumber,
    inputPowerUnavailableReason: z.string().nullable(), quality: z.string(), confidence: z.string(),
  }),
  battery: z.object({
    voltageV: nullableNumber, voltageQuality: z.string(),
    estimatedHoursToFull: rangeSchema.nullish(),
  }),
  outageSession: z.object({
    id: z.string(), startedAt: z.string(), endedAt: z.string().nullable(),
    energyUsedWh: nullableNumber, remainingAcEnergyWh: rangeSchema,
    startingAcEnergyWh: rangeSchema.nullish(), runtimeRemainingHours: rangeSchema, immediateRuntimeRemainingHours: rangeSchema.optional(), currentOutputPowerW: nullableNumber,
    recentOutputPowerW: nullableNumber,
    estimateStatus: z.enum(['available', 'stale', 'insufficient_inputs', 'uncertain']),
    reason: z.string().nullable(),
    model: z.object({
      batteryChemistry: z.string(), nominalVoltageV: z.number(), capacityAh: z.number(),
      nominalDcEnergyWh: z.number(), fullPackUsableAcEnergyWh: rangeSchema,
      startsFullAtConfirmedOutage: z.boolean(), chargingDuringOutage: z.boolean(),
      idlePowerW: nullableNumber, recentLoadWindowSeconds: nullableNumber,
    }),
    lastCalculatedAt: z.string().nullable(), gapCount: z.number().int().nonnegative(),
    gaps: z.array(outageGapSchema),
  }).nullable(),
})

export const outageSessionSchema = z.object({
  id: z.string(), startedAt: z.string(), endedAt: z.string().nullable(),
  energyUsedWh: nullableNumber, estimateStatus: z.string(),
  reason: z.string().nullable(), gapCount: z.number().int().nonnegative(),
  gaps: z.array(outageGapSchema),
})

export const gapEstimateResponseSchema = z.object({
  applied: z.literal(true), sessionId: z.string(), gap: outageGapSchema,
})

export const outageSessionsSchema = z.object({ sessions: z.array(outageSessionSchema) })

export const manualBackfillResultSchema = z.object({
  outageStartedAt: z.string(), coveredUntil: z.string(), averageLoadW: z.number(),
  energyUsedWh: z.number(), fullBatteryAtStart: z.boolean(), note: z.string().nullable(),
  updatedAt: z.string(),
})

export const backfillResponseSchema = z.object({
  applied: z.literal(true), manualBackfill: manualBackfillResultSchema,
})
