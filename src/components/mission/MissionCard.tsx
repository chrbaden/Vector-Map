import React from 'react'
import { useNavigate } from 'react-router-dom'
import { Clock, Route, ArrowRight } from 'lucide-react'
import type { Mission } from '../../types'
import { StatusBadge } from '../ui/Badge'
import { ConfidenceBar } from '../ui/ConfidenceBar'

interface Props {
  mission: Mission
}

export const MissionCard: React.FC<Props> = ({ mission }) => {
  const navigate = useNavigate()

  const lastMod = new Date(mission.lastModified)
  const relTime = formatRelative(lastMod)

  return (
    <div
      onClick={() => navigate('/review')}
      style={{
        background: '#111e36',
        border: '1px solid #1e3358',
        borderRadius: 8,
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.15s',
      }}
      onMouseEnter={(e) => {
        ;(e.currentTarget as HTMLDivElement).style.borderColor = '#334155'
        ;(e.currentTarget as HTMLDivElement).style.background = '#162644'
      }}
      onMouseLeave={(e) => {
        ;(e.currentTarget as HTMLDivElement).style.borderColor = '#1e3358'
        ;(e.currentTarget as HTMLDivElement).style.background = '#111e36'
      }}
    >
      {/* SVG Route Thumbnail */}
      <div style={{ background: '#0d1526', height: 100, position: 'relative', overflow: 'hidden' }}>
        <svg width="100%" height="100%" viewBox="0 0 300 100" preserveAspectRatio="xMidYMid meet">
          {/* Grid lines */}
          {[20, 40, 60, 80].map((y) => (
            <line key={y} x1="0" y1={y} x2="300" y2={y} stroke="#1e3358" strokeWidth="0.5" />
          ))}
          {[50, 100, 150, 200, 250].map((x) => (
            <line key={x} x1={x} y1="0" x2={x} y2="100" stroke="#1e3358" strokeWidth="0.5" />
          ))}

          {/* Corridor fill */}
          <path
            d="M 20 65 C 80 55, 140 45, 200 50 C 240 53, 270 40, 280 38 L 280 52 C 270 54, 240 67, 200 64 C 140 59, 80 69, 20 79 Z"
            fill="rgba(0,212,255,0.07)"
            stroke="rgba(0,212,255,0.2)"
            strokeWidth="0.5"
          />

          {/* Route line */}
          <path
            d="M 20 72 C 80 62, 140 52, 200 57 C 240 60, 270 47, 280 45"
            fill="none"
            stroke="#00D4FF"
            strokeWidth="1.5"
            strokeDasharray="6 3"
          />

          {/* Feature dots */}
          {[70, 130, 175, 225, 265].map((x, i) => {
            const colors = ['#10B981', '#F59E0B', '#EF4444', '#10B981', '#F59E0B']
            const ys = [60, 50, 55, 58, 46]
            return (
              <circle key={i} cx={x} cy={ys[i]} r="3.5" fill={colors[i]} opacity="0.9" />
            )
          })}

          {/* Start/end labels */}
          <circle cx="20" cy="72" r="5" fill="#10B981" />
          <text x="28" y="76" fill="#10B981" fontSize="9" fontFamily="monospace" fontWeight="700">A</text>
          <circle cx="280" cy="45" r="5" fill="#00D4FF" />
          <text x="256" y="49" fill="#00D4FF" fontSize="9" fontFamily="monospace" fontWeight="700">B</text>
        </svg>

        <div style={{ position: 'absolute', top: 8, right: 8 }}>
          <StatusBadge status={mission.status} />
        </div>
      </div>

      <div style={{ padding: '12px 14px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#cbd5e1', marginBottom: 8 }}>
          {mission.name}
        </div>

        <ConfidenceBar score={mission.confidence} size="sm" />

        <div className="flex items-center justify-between mt-3" style={{ fontSize: 11, color: '#475569' }}>
          <div className="flex items-center gap-1">
            <Route size={11} />
            <span className="font-mono">{mission.distance.toFixed(1)} km</span>
          </div>
          <div className="flex items-center gap-1">
            <Clock size={11} />
            <span>{relTime}</span>
          </div>
          <ArrowRight size={12} style={{ color: '#1e3358' }} />
        </div>
      </div>
    </div>
  )
}

function formatRelative(date: Date): string {
  const now = Date.now()
  const diff = now - date.getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 7) return `${days}d ago`
  if (days < 30) return `${Math.floor(days / 7)}w ago`
  return date.toLocaleDateString()
}
