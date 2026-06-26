import React from 'react'
import { confidenceColor, confidenceLabel } from '../../api/mock'

interface Props {
  score: number
  showLabel?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export const ConfidenceBar: React.FC<Props> = ({
  score,
  showLabel = true,
  size = 'md',
  className = '',
}) => {
  const color = confidenceColor(score)
  const label = confidenceLabel(score)

  const barHeight = size === 'sm' ? 3 : size === 'lg' ? 6 : 4
  const fontSize = size === 'sm' ? '10px' : size === 'lg' ? '14px' : '12px'

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        style={{
          width: size === 'sm' ? 60 : size === 'lg' ? 120 : 80,
          height: barHeight,
          background: '#1e3358',
          borderRadius: 2,
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <div
          style={{
            width: `${score}%`,
            height: '100%',
            background: color,
            borderRadius: 2,
            transition: 'width 0.4s ease',
          }}
        />
      </div>
      {showLabel && (
        <span
          className="font-mono"
          style={{ color, fontSize, fontWeight: 600, minWidth: 28 }}
        >
          {score}
        </span>
      )}
      {showLabel && (
        <span
          style={{
            fontSize: '10px',
            color,
            fontWeight: 700,
            letterSpacing: '0.05em',
            opacity: 0.8,
          }}
        >
          {label}
        </span>
      )}
    </div>
  )
}
