import React, { useEffect, useRef } from 'react'
import maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import type { Coordinate, MatchOutcome } from '../../types'

interface Props {
  plannedPath: Coordinate[]
  actualPath: Coordinate[]
  matchOutcomes: MatchOutcome[]
  className?: string
}

export const FlightPathOverlay: React.FC<Props> = ({
  plannedPath,
  actualPath,
  matchOutcomes,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<maplibregl.Map | null>(null)

  useEffect(() => {
    if (!containerRef.current || plannedPath.length === 0) return

    const center = plannedPath[Math.floor(plannedPath.length / 2)]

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
              'raster-brightness-max': 0.2,
              'raster-saturation': -1,
            },
          },
        ],
      },
      center: [center.lng, center.lat],
      zoom: 12,
    })

    map.on('load', () => {
      // Planned path
      map.addSource('planned', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: plannedPath.map((p) => [p.lng, p.lat]),
          },
          properties: {},
        },
      })
      map.addLayer({
        id: 'planned-line',
        type: 'line',
        source: 'planned',
        paint: { 'line-color': '#00D4FF', 'line-width': 2, 'line-dasharray': [4, 3] },
      })

      // Actual path
      map.addSource('actual', {
        type: 'geojson',
        data: {
          type: 'Feature',
          geometry: {
            type: 'LineString',
            coordinates: actualPath.map((p) => [p.lng, p.lat]),
          },
          properties: {},
        },
      })
      map.addLayer({
        id: 'actual-line',
        type: 'line',
        source: 'actual',
        paint: { 'line-color': '#F59E0B', 'line-width': 2 },
      })

      // Match outcome markers
      matchOutcomes.forEach((outcome) => {
        const el = document.createElement('div')
        const color = outcome.matched ? '#10B981' : '#EF4444'
        el.style.cssText = `
          width: 16px; height: 16px; border-radius: 50%;
          background: ${color}; border: 2px solid #080d1a;
          box-shadow: 0 0 8px ${color}88; cursor: pointer;
        `
        new maplibregl.Marker({ element: el })
          .setLngLat([outcome.location.lng, outcome.location.lat])
          .setPopup(
            new maplibregl.Popup({ offset: 16, closeButton: false }).setHTML(
              `<div style="font-size:11px"><strong style="color:${color}">${outcome.matched ? '✓ Matched' : '✗ Failed'}</strong><br/>${outcome.featureName}<br/><span style="color:#94a3b8">${outcome.featureType.replace('_', ' ')}</span>${outcome.deviation ? `<br/>Deviation: <span style="font-family:monospace">${outcome.deviation}m</span>` : ''}</div>`
            )
          )
          .addTo(map)
      })
    })

    mapRef.current = map
    return () => { map.remove(); mapRef.current = null }
  }, [plannedPath, actualPath, matchOutcomes])

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: '100%', height: '100%', background: '#080d1a' }}
    />
  )
}
