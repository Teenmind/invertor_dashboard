export interface Measurement {
  name: string
  register: number
  raw: number | null
  value: number | null
  unit: string | null
  confidence: string
  quality: string
  source: string
}

export interface ReadingsResponse {
  timestamp: string
  status: string
  deviceCode: number | null
  loggerId: string | null
  measurements: Measurement[]
}

export interface HealthResponse {
  status: string
  lastSnapshotAt: string | null
  lastError: string | { message: string; timestamp: string } | null
}
