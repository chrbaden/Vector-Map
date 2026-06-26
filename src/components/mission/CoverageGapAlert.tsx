import React from 'react'
import { AlertTriangle, AlertOctagon } from 'lucide-react'

interface Gap {
  startKm: number
  endKm: number
  severity: 'warning' | 'critical'
}

interface Props {
  gaps: Gap[]
}

export const CoverageGapAlert: React.FC<Props> = ({ gaps }) => {
  if (gaps.length === 0) return null

  return (
    <div className="flex flex-col gap-2">
      {gaps.map((gap, i) => (
        <div
          key={i}
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 10,
            padding: '10px 12px',
            borderRadius: 6,
            border: `1px solid ${gap.severity === 'critical' ? 'rgba(239,68,68,0.4)' : 'rgba(245,158,11,0.4)'}`,
            background: gap.severity === 'critical' ? 'rgba(239,68,68,0.08)' : 'rgba(245,158,11,0.08)',
          }}
        >
          <div style={{ color: gap.severity === 'critical' ? '#EF4444' : '#F59E0B', marginTop: 1, flexShrink: 0 }}>
            {gap.severity === 'critical' ? <AlertOctagon size={15} /> : <AlertTriangle size={15} />}
          </div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: gap.severity === 'critical' ? '#EF4444' : '#F59E0B', marginBottom: 2 }}>
              Coverage gap: km{' '}
              <span className="font-mono">{gap.startKm.toFixed(1)}</span>–km{' '}
              <span className="font-mono">{gap.endKm.toFixed(1)}</span>
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', lineHeight: 1.5 }}>
              {gap.severity === 'critical'
                ? 'No navigation references in this segment. Drone will rely on dead-reckoning only — high position error risk.'
                : 'No high-confidence references in this segment. Consider adding manual references or widening the corridor.'}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
