import React, { useEffect, useRef } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Coordinate, FeatureSuggestion } from '../../types'
import { confidenceColor } from '../../api/mock'

interface Props {
  center?: Coordinate
  zoom?: number
  onMapClick?: (coord: Coordinate) => void
  startPoint?: Coordinate | null
  endPoint?: Coordinate | null
  features?: FeatureSuggestion[]
  hoveredFeatureId?: string | null
  onFeatureHover?: (id: string | null) => void
  showRoute?: boolean
  className?: string
  style?: React.CSSProperties
}

export const MapContainer: React.FC<Props> = ({
  center = { lat: 51.5, lng: -1.2 },
  zoom = 10,
  onMapClick,
  startPoint,
  endPoint,
  features = [],
  hoveredFeatureId,
  onFeatureHover,
  showRoute: _showRoute = false,
  className = '',
  style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)
  const markersRef = useRef<maplibregl.Marker[]>([])
  const featureMarkersRef = useRef<Map<string, maplibregl.Marker>>(new Map())

  useEffect(() => {
    if (!containerRef.current) return

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          'osm-tiles': {
            type: 'raster',
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            tileSize: 256,
            attribution: '© OpenStreetMap contributors',
          },
        },
        layers: [
          {
            id: 'osm-tiles',
            type: 'raster',
            source: 'osm-tiles',
            paint: {
              'raster-opacity': 0.3,
              'raster-brightness-min': 0,
              'raster-brightness-max': 0.2,
              'raster-saturation': -1,
              'raster-contrast': 0.1,
            },
          },
        ],
      },
      center: [center.lng, center.lat],
      zoom,
    })

    map.addControl(new maplibregl.NavigationControl(), 'top-right')

    map.on('click', (e) => {
      if (onMapClick) {
        onMapClick({ lat: e.lngLat.lat, lng: e.lngLat.lng })
      }
    })

    // Apply dark tint overlay
    map.on('load', () => {
      // Add corridor/route source
      map.addSource('route', {
        type: 'geojson',
        data: { type: 'FeatureCollection', features: [] },
      })
      map.addLayer({
        id: 'route-line',
        type: 'line',
        source: 'route',
        paint: {
          'line-color': '#00D4FF',
          'line-width': 2,
          'line-dasharray': [4, 3],
          'line-opacity': 0.8,
        },
      })
      map.addLayer({
        id: 'corridor',
        type: 'fill',
        source: 'route',
        filter: ['==', ['geometry-type'], 'Polygon'],
        paint: {
          'fill-color': '#00D4FF',
          'fill-opacity': 0.06,
        },
      })
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Update route when start/end change
  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.isStyleLoaded()) return

    const source = map.getSource('route') as maplibregl.GeoJSONSource
    if (!source) return

    if (startPoint && endPoint) {
      const coords: [number, number][] = [
        [startPoint.lng, startPoint.lat],
        [endPoint.lng, endPoint.lat],
      ]
      source.setData({
        type: 'FeatureCollection',
        features: [
          {
            type: 'Feature',
            geometry: { type: 'LineString', coordinates: coords },
            properties: {},
          },
        ],
      })
    } else {
      source.setData({ type: 'FeatureCollection', features: [] })
    }
  }, [startPoint, endPoint])

  // Start/end markers
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    markersRef.current.forEach((m) => m.remove())
    markersRef.current = []

    if (startPoint) {
      const el = createWaypointEl('A', '#10B981')
      const m = new maplibregl.Marker({ element: el }).setLngLat([startPoint.lng, startPoint.lat]).addTo(map)
      markersRef.current.push(m)
    }
    if (endPoint) {
      const el = createWaypointEl('B', '#00D4FF')
      const m = new maplibregl.Marker({ element: el }).setLngLat([endPoint.lng, endPoint.lat]).addTo(map)
      markersRef.current.push(m)
    }
  }, [startPoint, endPoint])

  // Feature markers
  useEffect(() => {
    const map = mapRef.current
    if (!map) return

    featureMarkersRef.current.forEach((m) => m.remove())
    featureMarkersRef.current.clear()

    features.forEach((f) => {
      if (f.accepted === false) return
      const el = createFeaturePinEl(f.score)
      el.title = f.name
      const popup = new maplibregl.Popup({ offset: 20, closeButton: false }).setHTML(
        `<div style="font-size:12px"><strong style="color:#00D4FF">${f.name}</strong><br/><span style="color:#94a3b8">${f.type.replace('_', ' ')}</span><br/><span style="color:${confidenceColor(f.score)};font-family:monospace;font-weight:700">Score: ${f.score}</span></div>`
      )
      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([f.location.lng, f.location.lat])
        .setPopup(popup)
        .addTo(map)

      el.addEventListener('mouseenter', () => {
        onFeatureHover?.(f.id)
        marker.getPopup()?.addTo(map)
      })
      el.addEventListener('mouseleave', () => {
        onFeatureHover?.(null)
        marker.getPopup()?.remove()
      })

      featureMarkersRef.current.set(f.id, marker)
    })
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [features])

  // Highlight hovered feature
  useEffect(() => {
    featureMarkersRef.current.forEach((marker, id) => {
      const el = marker.getElement()
      const pin = el.querySelector('.pin-dot') as HTMLElement
      if (pin) {
        pin.style.transform = id === hoveredFeatureId ? 'scale(1.5)' : 'scale(1)'
        pin.style.zIndex = id === hoveredFeatureId ? '10' : '1'
      }
    })
  }, [hoveredFeatureId])

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        background: '#080d1a',
        ...style,
      }}
    />
  )
}

function createWaypointEl(label: string, color: string): HTMLElement {
  const el = document.createElement('div')
  el.style.cssText = `
    width: 32px; height: 32px; border-radius: 50% 50% 50% 0;
    background: ${color}; border: 2px solid #080d1a;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 800; color: #080d1a;
    transform: rotate(-45deg); cursor: pointer;
    box-shadow: 0 2px 8px rgba(0,0,0,0.5);
  `
  const inner = document.createElement('div')
  inner.style.cssText = 'transform: rotate(45deg);'
  inner.textContent = label
  el.appendChild(inner)
  return el
}

function createFeaturePinEl(score: number): HTMLElement {
  const color = confidenceColor(score)
  const el = document.createElement('div')
  el.style.cssText = 'cursor: pointer; display: flex; align-items: center; justify-content: center;'

  const dot = document.createElement('div')
  dot.className = 'pin-dot'
  dot.style.cssText = `
    width: 14px; height: 14px; border-radius: 50%;
    background: ${color}; border: 2px solid #080d1a;
    box-shadow: 0 0 8px ${color}88;
    transition: transform 0.15s;
  `
  el.appendChild(dot)
  return el
}
