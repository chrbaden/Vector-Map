import { create } from 'zustand'
import type { Coordinate } from '../types'

interface MapState {
  center: Coordinate
  zoom: number
  hoveredFeatureId: string | null
  selectedFeatureId: string | null
  setCenter: (c: Coordinate) => void
  setZoom: (z: number) => void
  setHoveredFeature: (id: string | null) => void
  setSelectedFeature: (id: string | null) => void
}

export const useMapStore = create<MapState>((set) => ({
  center: { lat: 51.5, lng: -1.2 },
  zoom: 10,
  hoveredFeatureId: null,
  selectedFeatureId: null,
  setCenter: (center) => set({ center }),
  setZoom: (zoom) => set({ zoom }),
  setHoveredFeature: (id) => set({ hoveredFeatureId: id }),
  setSelectedFeature: (id) => set({ selectedFeatureId: id }),
}))
