import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
  onClick?: () => void
  hoverable?: boolean
}

export const Card: React.FC<CardProps> = ({ children, className = '', style, onClick, hoverable }) => (
  <div
    onClick={onClick}
    style={{
      background: '#111e36',
      border: '1px solid #1e3358',
      borderRadius: 8,
      ...style,
    }}
    className={`${className} ${hoverable ? 'cursor-pointer transition-all duration-150 hover:border-[#334155] hover:bg-[#162644]' : ''}`}
  >
    {children}
  </div>
)

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`px-5 py-4 border-b border-[#1e3358] ${className}`}>{children}</div>
)

export const CardBody: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <div className={`px-5 py-4 ${className}`}>{children}</div>
)
