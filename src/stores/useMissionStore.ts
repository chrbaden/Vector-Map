import { create } from 'zustand'
import type { FeatureSuggestion, Mission, MissionPackage, MissionPlan, PlannerStep } from '../types'

export interface MissionState {
  missions: Mission[]
  setMissions: (missions: Mission[]) => void

  // Active planner session
  currentStep: PlannerStep
  plan: MissionPlan
  isAnalysing: boolean
  analysisProgress: number
  compiledPackage: MissionPackage | null

  setStep: (step: PlannerStep) => void
  updatePlan: (partial: Partial<MissionPlan>) => void
  setAnalysing: (v: boolean) => void
  setAnalysisProgress: (v: number) => void
  setFeatures: (features: FeatureSuggestion[]) => void
  acceptFeature: (id: string) => void
  rejectFeature: (id: string) => void
  resetPlan: () => void
  setCompiledPackage: (pkg: MissionPackage | null) => void
  routeConfidence: () => number
  coverageGaps: () => { startKm: number; endKm: number; severity: 'warning' | 'critical' }[]
}

const DEFAULT_PLAN: MissionPlan = {
  name: '',
  start: null,
  end: null,
  corridorWidth: 200,
  altitude: 120,
  speed: 18,
  cameraAngle: 'nadir',
  season: 'summer',
  lighting: 'daylight',
  weather: 'clear',
  features: [],
  recoveryBehavior: 'loiter',
}

export const useMissionStore = create<MissionState>((set, get) => ({
  missions: [],
  setMissions: (missions) => set({ missions }),

  currentStep: 1,
  plan: { ...DEFAULT_PLAN },
  isAnalysing: false,
  analysisProgress: 0,
  compiledPackage: null,

  setStep: (step) => set({ currentStep: step }),
  updatePlan: (partial) => set((s) => ({ plan: { ...s.plan, ...partial } })),
  setAnalysing: (v) => set({ isAnalysing: v }),
  setAnalysisProgress: (v) => set({ analysisProgress: v }),
  setFeatures: (features) => set((s) => ({ plan: { ...s.plan, features } })),
  acceptFeature: (id) =>
    set((s) => ({
      plan: {
        ...s.plan,
        features: s.plan.features.map((f) =>
          f.id === id ? { ...f, accepted: true } : f
        ),
      },
    })),
  rejectFeature: (id) =>
    set((s) => ({
      plan: {
        ...s.plan,
        features: s.plan.features.map((f) =>
          f.id === id ? { ...f, accepted: false } : f
        ),
      },
    })),
  resetPlan: () =>
    set({
      currentStep: 1,
      plan: { ...DEFAULT_PLAN },
      isAnalysing: false,
      analysisProgress: 0,
      compiledPackage: null,
    }),
  setCompiledPackage: (pkg) => set({ compiledPackage: pkg }),

  routeConfidence: () => {
    const { plan } = get()
    const accepted = plan.features.filter((f) => f.accepted !== false)
    if (accepted.length === 0) return 0
    const avg = accepted.reduce((sum, f) => sum + f.score, 0) / accepted.length
    return Math.round(avg)
  },

  coverageGaps: () => {
    const { plan } = get()
    const accepted = plan.features.filter((f) => f.accepted !== false)
    const gaps: { startKm: number; endKm: number; severity: 'warning' | 'critical' }[] = []

    // Mock gap detection based on feature count and scores
    if (accepted.length < 3) {
      gaps.push({ startKm: 0, endKm: 5, severity: 'critical' })
    } else {
      const lowScore = accepted.filter((f) => f.score < 41)
      if (lowScore.length > accepted.length * 0.5) {
        gaps.push({ startKm: 4.2, endKm: 6.1, severity: 'warning' })
      }
    }
    return gaps
  },
}))
