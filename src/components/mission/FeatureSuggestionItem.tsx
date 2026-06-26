import React from 'react'
import { Check, X, MapPin, Zap, Droplets, Mountain, Radio, Train, Building, Factory, Trees, Waves } from 'lucide-react'
import type { FeatureSuggestion, FeatureType } from '../../types'
import { ConfidenceBar } from '../ui/ConfidenceBar'
import { confidenceColor } from '../../api/mock'

const TYPE_ICONS: Record<FeatureType, React.ReactNode> = {
  road_intersection: <MapPin size={14} />,
  building_cluster: <Building size={14} />,
  water_body: <Droplets size={14} />,
  terrain_peak: <Mountain size={14} />,
  power_line: <Zap size={14} />,
  railway: <Train size={14} />,
  bridge: <Radio size={14} />,
  industrial: <Factory size={14} />,
  forest_edge: <Trees size={14} />,
  coastline: <Waves size={14} />,
}

const TYPE_LABELS: Record<FeatureType, string> = {
  road_intersection: 'Road Junction',
  building_cluster: 'Building Cluster',
  water_body: 'Water Body',
  terrain_peak: 'Terrain Peak',
  power_line: 'Power Line',
  railway: 'Railway',
  bridge: 'Bridge',
  industrial: 'Industrial',
  forest_edge: 'Forest Edge',
  coastline: 'Coastline',
}

interface Props {
  feature: FeatureSuggestion
  onAccept?: (id: string) => void
  onReject?: (id: string) => void
  onHover?: (id: string | null) => void
  isHighlighted?: boolean
  showActions?: boolean
  index?: number
}

export const FeatureSuggestionItem: React.FC<Props> = ({
  feature,
  onAccept,
  onReject,
  onHover,
  isHighlighted,
  showActions = true,
  index,
}) => {
  const color = confidenceColor(feature.score)
  const rejected = feature.accepted === false
  const accepted = feature.accepted === true

  return (
    <div
      onMouseEnter={() => onHover?.(feature.id)}
      onMouseLeave={() => onHover?.(null)}
      style={{
        padding: '10px 12px',
        borderRadius: 6,
        border: `1px solid ${isHighlighted ? '#00D4FF' : rejected ? 'rgba(239,68,68,0.2)' : '#1e3358'}`,
        background: isHighlighted
          ? 'rgba(0,212,255,0.05)'
          : rejected
          ? 'rgba(239,68,68,0.04)'
          : '#0d1526',
        marginBottom: 6,
        transition: 'all 0.15s',
        opacity: rejected ? 0.5 : 1,
      }}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          {index !== undefined && (
            <span
              className="font-mono"
              style={{
                fontSize: 10,
                color: '#475569',
                minWidth: 20,
                paddingTop: 1,
              }}
            >
              {String(index + 1).padStart(2, '0')}
            </span>
          )}
          <div
            style={{ color, marginTop: 1, flexShrink: 0 }}
          >
            {TYPE_ICONS[feature.type]}
          </div>
          <div className="flex-1 min-w-0">
            <div style={{ fontSize: 13, fontWeight: 500, color: '#cbd5e1', marginBottom: 2 }}>
              {feature.name}
            </div>
            <div style={{ fontSize: 11, color: '#475569', marginBottom: 4 }}>
              {TYPE_LABELS[feature.type]}
              {' · '}
              <span className="font-mono" style={{ color: '#64748b' }}>
                {feature.location.lat.toFixed(5)}, {feature.location.lng.toFixed(5)}
              </span>
            </div>
            <ConfidenceBar score={feature.score} size="sm" />
            <div style={{ fontSize: 11, color: '#475569', marginTop: 4, lineHeight: 1.4 }}>
              {feature.reason}
            </div>
          </div>
        </div>
        {showActions && (
          <div className="flex gap-1 flex-shrink-0">
            {!accepted && (
              <button
                onClick={() => onAccept?.(feature.id)}
                title="Accept"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 4,
                  border: '1px solid rgba(16,185,129,0.3)',
                  background: accepted ? 'rgba(16,185,129,0.2)' : 'transparent',
                  color: '#10B981',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.1s',
                }}
              >
                <Check size={14} />
              </button>
            )}
            {accepted && (
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 4,
                  background: 'rgba(16,185,129,0.2)',
                  border: '1px solid rgba(16,185,129,0.5)',
                  color: '#10B981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                <Check size={14} />
              </span>
            )}
            {!rejected && (
              <button
                onClick={() => onReject?.(feature.id)}
                title="Reject"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 4,
                  border: '1px solid rgba(239,68,68,0.3)',
                  background: 'transparent',
                  color: '#EF4444',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.1s',
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
