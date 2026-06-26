import React from 'react'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  mono?: boolean
}

export const Input: React.FC<InputProps> = ({ label, error, mono, className = '', ...props }) => (
  <div className="flex flex-col gap-1">
    {label && (
      <label style={{ fontSize: 12, color: '#64748b', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        {label}
      </label>
    )}
    <input
      className={`${mono ? 'font-mono' : ''} ${className}`}
      style={{
        background: '#0d1526',
        border: `1px solid ${error ? '#EF4444' : '#1e3358'}`,
        borderRadius: 6,
        padding: '8px 12px',
        color: '#cbd5e1',
        fontSize: 14,
        outline: 'none',
        width: '100%',
        transition: 'border-color 0.15s',
      }}
      onFocus={(e) => { e.target.style.borderColor = '#00D4FF' }}
      onBlur={(e) => { e.target.style.borderColor = error ? '#EF4444' : '#1e3358' }}
      {...props}
    />
    {error && <span style={{ fontSize: 11, color: '#EF4444' }}>{error}</span>}
  </div>
)

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
}

export const Select: React.FC<SelectProps> = ({ label, className = '', children, ...props }) => (
  <div className="flex flex-col gap-1">
    {label && (
      <label style={{ fontSize: 12, color: '#64748b', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
        {label}
      </label>
    )}
    <select
      className={className}
      style={{
        background: '#0d1526',
        border: '1px solid #1e3358',
        borderRadius: 6,
        padding: '8px 12px',
        color: '#cbd5e1',
        fontSize: 14,
        outline: 'none',
        width: '100%',
        cursor: 'pointer',
      }}
      {...props}
    >
      {children}
    </select>
  </div>
)

interface SliderProps {
  label?: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (v: number) => void
}

export const Slider: React.FC<SliderProps> = ({ label, value, min, max, step = 1, unit, onChange }) => (
  <div className="flex flex-col gap-2">
    {label && (
      <div className="flex justify-between items-center">
        <label style={{ fontSize: 12, color: '#64748b', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
          {label}
        </label>
        <span className="font-mono" style={{ fontSize: 13, color: '#00D4FF', fontWeight: 600 }}>
          {value}{unit}
        </span>
      </div>
    )}
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{
        width: '100%',
        accentColor: '#00D4FF',
        cursor: 'pointer',
      }}
    />
    <div className="flex justify-between" style={{ fontSize: 10, color: '#475569' }}>
      <span className="font-mono">{min}{unit}</span>
      <span className="font-mono">{max}{unit}</span>
    </div>
  </div>
)
