export type MissionStatus = 'Draft' | 'Planned' | 'Flown' | 'Reviewed'

export interface Coordinate {
  lat: number
  lng: number
}

export interface Mission {
  id: string
  name: string
  status: MissionStatus
  confidence: number
  distance: number // km
  lastModified: string
  start: Coordinate
  end: Coordinate
  corridorWidth: number // meters
  altitude: number // meters
  speed: number // m/s
  cameraAngle: 'nadir' | 'oblique'
  features: FeatureSuggestion[]
  createdAt: string
}

export interface FeatureSuggestion {
  id: string
  type: FeatureType
  location: Coordinate
  score: number // 0-100
  reason: string
  accepted: boolean | null // null = pending
  name: string
}

export type FeatureType =
  | 'road_intersection'
  | 'building_cluster'
  | 'water_body'
  | 'terrain_peak'
  | 'power_line'
  | 'railway'
  | 'bridge'
  | 'industrial'
  | 'forest_edge'
  | 'coastline'

export interface MissionPackage {
  missionId: string
  size: number // bytes
  downloadUrl: string
  vectorLayers: number
  referenceCount: number
  droneReady: boolean
  compiledAt: string
}

export interface FlightReview {
  missionId: string
  plannedPath: Coordinate[]
  actualPath: Coordinate[]
  matchOutcomes: MatchOutcome[]
  matchRate: number // 0-100
  totalFeatures: number
  matchedFeatures: number
  feedbackCount: number
}

export interface MatchOutcome {
  featureId: string
  featureName: string
  featureType: FeatureType
  location: Coordinate
  matched: boolean
  confidence: number
  deviation?: number // meters from expected
}

export interface MapArea {
  id: string
  name: string
  bounds: [Coordinate, Coordinate] // SW, NE
  sizeBytes: number
  freshness: string
  tags: string[]
  featureCount: number
}

export interface DroneProfile {
  id: string
  name: string
  camera: string
  focalLength: number // mm
  sensorWidth: number // mm
  imu: string
  thermal: boolean
  maxAltitude: number
}

export interface CoverageGap {
  startKm: number
  endKm: number
  severity: 'warning' | 'critical'
}

export type PlannerStep = 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface MissionPlan {
  name: string
  start: Coordinate | null
  end: Coordinate | null
  corridorWidth: number
  altitude: number
  speed: number
  cameraAngle: 'nadir' | 'oblique'
  season: string
  lighting: string
  weather: string
  features: FeatureSuggestion[]
  recoveryBehavior: 'loiter' | 'return' | 'dead-reckoning'
}
