import type {
  FeatureSuggestion,
  FeatureType,
  FlightReview,
  MapArea,
  Mission,
  MissionPackage,
  MissionPlan,
  Coordinate,
} from '../types'

const delay = (ms: number) => new Promise((r) => setTimeout(r, ms))

function randomId(): string {
  return Math.random().toString(36).slice(2, 10).toUpperCase()
}


const FEATURE_TYPES: FeatureType[] = [
  'road_intersection',
  'building_cluster',
  'water_body',
  'terrain_peak',
  'power_line',
  'railway',
  'bridge',
  'industrial',
  'forest_edge',
  'coastline',
]

const FEATURE_NAMES: Record<FeatureType, string[]> = {
  road_intersection: ['Junction A4/M40', 'B2132 Roundabout', 'Crossroads Grid-7'],
  building_cluster: ['Industrial Estate Alpha', 'Retail Park North', 'Warehouse Complex'],
  water_body: ['River Bend Feature', 'Reservoir Edge', 'Canal Junction'],
  terrain_peak: ['Hill Summit 312m', 'Ridge Outcrop', 'Elevated Plateau'],
  power_line: ['HV Pylon Row', 'Substation Array', 'Transmission Line'],
  railway: ['Rail Junction North', 'Station Platform', 'Signal Box Complex'],
  bridge: ['Motorway Overpass', 'Pedestrian Bridge', 'Rail Viaduct'],
  industrial: ['Cooling Tower Pair', 'Factory Roof Array', 'Tank Farm'],
  forest_edge: ['Woodland Boundary', 'Treeline Feature', 'Forest Clearing'],
  coastline: ['Cliff Edge Feature', 'Beach Headland', 'Estuary Margin'],
}

const REASONS: Record<string, string> = {
  high: 'Highly distinctive geometry, stable year-round, strong contrast in all sensors.',
  mid: 'Moderate distinctiveness. Reliable in good visibility but may degrade in heavy weather.',
  low: 'Low contrast or seasonal variation likely. Use only if no higher-confidence alternatives exist.',
}

export async function analyseRoute(
  _plan: Partial<MissionPlan>
): Promise<FeatureSuggestion[]> {
  await delay(1500)

  const features: FeatureSuggestion[] = []
  const count = 10 + Math.floor(Math.random() * 3)

  // Spread features along a mock corridor
  const baseLat = 51.5
  const baseLng = -1.2

  for (let i = 0; i < count; i++) {
    const type = FEATURE_TYPES[Math.floor(Math.random() * FEATURE_TYPES.length)]
    const names = FEATURE_NAMES[type]
    const name = names[Math.floor(Math.random() * names.length)] + ` #${i + 1}`
    const score = Math.floor(20 + Math.random() * 80)
    const reason =
      score >= 71 ? REASONS.high : score >= 41 ? REASONS.mid : REASONS.low

    features.push({
      id: randomId(),
      type,
      name,
      score,
      reason,
      accepted: null,
      location: {
        lat: baseLat + (Math.random() - 0.5) * 0.15 + i * 0.008,
        lng: baseLng + (Math.random() - 0.5) * 0.15 + i * 0.012,
      },
    })
  }

  return features.sort((a, b) => b.score - a.score)
}

export async function compileMission(
  plan: Partial<MissionPlan>
): Promise<MissionPackage> {
  await delay(800)
  const featureCount = (plan.features ?? []).filter((f) => f.accepted !== false).length
  const size = 1200000 + featureCount * 85000 + Math.floor(Math.random() * 200000)

  return {
    missionId: randomId(),
    size,
    downloadUrl: `/mock-downloads/mission-${randomId()}.vnavpkg`,
    vectorLayers: 4,
    referenceCount: featureCount,
    droneReady: true,
    compiledAt: new Date().toISOString(),
  }
}

export async function importFlightLog(_file: File): Promise<FlightReview> {
  await delay(1200)
  const baseLat = 51.5
  const baseLng = -1.2
  const points = 20

  const plannedPath: Coordinate[] = Array.from({ length: points }, (_, i) => ({
    lat: baseLat + i * 0.004,
    lng: baseLng + i * 0.006,
  }))

  const actualPath: Coordinate[] = plannedPath.map((p) => ({
    lat: p.lat + (Math.random() - 0.5) * 0.002,
    lng: p.lng + (Math.random() - 0.5) * 0.002,
  }))

  const outcomes = Array.from({ length: 10 }, (_, i) => {
    const type = FEATURE_TYPES[Math.floor(Math.random() * FEATURE_TYPES.length)]
    const matched = Math.random() > 0.25
    return {
      featureId: randomId(),
      featureName: `Feature ${String.fromCharCode(65 + i)}`,
      featureType: type,
      location: plannedPath[i * 2] ?? plannedPath[0],
      matched,
      confidence: matched ? 65 + Math.floor(Math.random() * 35) : Math.floor(Math.random() * 40),
      deviation: matched ? Math.floor(Math.random() * 15) : undefined,
    }
  })

  const matchedCount = outcomes.filter((o) => o.matched).length

  return {
    missionId: randomId(),
    plannedPath,
    actualPath,
    matchOutcomes: outcomes,
    matchRate: Math.round((matchedCount / outcomes.length) * 100),
    totalFeatures: outcomes.length,
    matchedFeatures: matchedCount,
    feedbackCount: 12,
  }
}

export async function getMapCoverage(_bounds?: unknown): Promise<MapArea[]> {
  await delay(400)

  return [
    {
      id: 'AREA-001',
      name: 'Thames Valley Corridor',
      bounds: [{ lat: 51.3, lng: -1.5 }, { lat: 51.7, lng: -0.8 }],
      sizeBytes: 2340000,
      freshness: '2026-04-12',
      tags: ['urban', 'suburban', 'motorway'],
      featureCount: 847,
    },
    {
      id: 'AREA-002',
      name: 'South Downs Route',
      bounds: [{ lat: 50.8, lng: -0.9 }, { lat: 51.1, lng: -0.1 }],
      sizeBytes: 1870000,
      freshness: '2026-05-03',
      tags: ['rural', 'terrain', 'coastal'],
      featureCount: 423,
    },
    {
      id: 'AREA-003',
      name: 'Midlands Grid Alpha',
      bounds: [{ lat: 52.1, lng: -2.1 }, { lat: 52.8, lng: -1.2 }],
      sizeBytes: 4120000,
      freshness: '2026-03-28',
      tags: ['urban', 'industrial', 'railway'],
      featureCount: 1203,
    },
    {
      id: 'AREA-004',
      name: 'Scottish Highlands East',
      bounds: [{ lat: 56.5, lng: -4.2 }, { lat: 57.8, lng: -2.8 }],
      sizeBytes: 980000,
      freshness: '2025-11-15',
      tags: ['rural', 'terrain', 'remote'],
      featureCount: 187,
    },
    {
      id: 'AREA-005',
      name: 'North Sea Coastal',
      bounds: [{ lat: 53.2, lng: 0.1 }, { lat: 54.1, lng: 1.8 }],
      sizeBytes: 1450000,
      freshness: '2026-06-01',
      tags: ['coastal', 'offshore', 'maritime'],
      featureCount: 312,
    },
  ]
}

export async function getMissions(): Promise<Mission[]> {
  await delay(300)

  return [
    {
      id: 'MSN-001',
      name: 'Thames Valley Survey Alpha',
      status: 'Reviewed',
      confidence: 84,
      distance: 14.2,
      lastModified: '2026-06-18T09:22:00Z',
      createdAt: '2026-06-10T08:00:00Z',
      start: { lat: 51.48, lng: -1.42 },
      end: { lat: 51.52, lng: -1.14 },
      corridorWidth: 200,
      altitude: 120,
      speed: 18,
      cameraAngle: 'nadir',
      features: [],
    },
    {
      id: 'MSN-002',
      name: 'South Downs Recon',
      status: 'Flown',
      confidence: 61,
      distance: 8.7,
      lastModified: '2026-06-20T14:15:00Z',
      createdAt: '2026-06-15T10:30:00Z',
      start: { lat: 50.88, lng: -0.82 },
      end: { lat: 50.94, lng: -0.51 },
      corridorWidth: 300,
      altitude: 150,
      speed: 22,
      cameraAngle: 'oblique',
      features: [],
    },
    {
      id: 'MSN-003',
      name: 'Midlands Grid Survey',
      status: 'Planned',
      confidence: 78,
      distance: 22.1,
      lastModified: '2026-06-22T11:45:00Z',
      createdAt: '2026-06-20T09:00:00Z',
      start: { lat: 52.34, lng: -1.98 },
      end: { lat: 52.71, lng: -1.32 },
      corridorWidth: 250,
      altitude: 100,
      speed: 20,
      cameraAngle: 'nadir',
      features: [],
    },
    {
      id: 'MSN-004',
      name: 'Coastal Route Echo',
      status: 'Draft',
      confidence: 38,
      distance: 5.3,
      lastModified: '2026-06-25T16:30:00Z',
      createdAt: '2026-06-25T16:00:00Z',
      start: { lat: 53.41, lng: 0.22 },
      end: { lat: 53.67, lng: 0.48 },
      corridorWidth: 400,
      altitude: 80,
      speed: 15,
      cameraAngle: 'oblique',
      features: [],
    },
    {
      id: 'MSN-005',
      name: 'Infrastructure Check Bravo',
      status: 'Reviewed',
      confidence: 92,
      distance: 11.8,
      lastModified: '2026-06-12T08:00:00Z',
      createdAt: '2026-06-05T07:00:00Z',
      start: { lat: 51.62, lng: -1.51 },
      end: { lat: 51.74, lng: -1.18 },
      corridorWidth: 150,
      altitude: 90,
      speed: 16,
      cameraAngle: 'nadir',
      features: [],
    },
  ]
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function confidenceColor(score: number): string {
  if (score >= 71) return '#10B981'
  if (score >= 41) return '#F59E0B'
  return '#EF4444'
}

export function confidenceLabel(score: number): string {
  if (score >= 71) return 'HIGH'
  if (score >= 41) return 'MED'
  return 'LOW'
}
