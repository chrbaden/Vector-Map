import React from 'react'
import type { MissionStatus } from '../../types'

interface StatusBadgeProps {
  status: MissionStatus
}

const STATUS_COLORS: Record<MissionStatus, { bg: string; text: string; border: string }> = {
  Draft: { bg: 'rgba(100,116,139,0.15)', text: '#94a3b8', border: 'rgba(100,116,139,0.3)' },
  Planned: { bg: 'rgba(0,212,255,0.1)', text: '#00D4FF', border: 'rgba(0,212,255,0.3)' },
  Flown: { bg: 'rgba(245,158,11,0.1)', text: '#F59E0B', border: 'rgba(245,158,11,0.3)' },
  Reviewed: { bg: 'rgba(16,185,129,0.1)', text: '#10B981', border: 'rgba(16,185,129,0.3)' },
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const colors = STATUS_COLORS[status]
  return (
    <span
      style={{
        background: colors.bg,
        color: colors.text,
        border: `1px solid ${colors.border}`,
        borderRadius: 4,
        padding: '2px 8px',
        fontSize: '11px',
        fontWeight: 700,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
      }}
    >
      {status}
    </span>
  )
}

interface TagProps {
  children: React.ReactNode
  color?: string
}

export const Tag: React.FC<TagProps> = ({ children, color = '#475569' }) => (
  <span
    style={{
      background: 'rgba(71,85,105,0.2)',
      color,
      border: '1px solid rgba(71,85,105,0.3)',
      borderRadius: 3,
      padding: '1px 6px',
      fontSize: '10px',
      fontWeight: 600,
      letterSpacing: '0.05em',
      textTransform: 'uppercase',
    }}
  >
    {children}
  </span>
)
