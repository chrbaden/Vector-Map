import React from 'react'
import { HardDrive, Layers, MapPin, CheckCircle, Download } from 'lucide-react'
import type { MissionPackage } from '../../types'
import { formatBytes } from '../../api/mock'
import { Button } from '../ui/Button'

interface Props {
  pkg: MissionPackage
  onDownload?: () => void
}

export const PackageStats: React.FC<Props> = ({ pkg, onDownload }) => {
  return (
    <div
      style={{
        background: '#0d1526',
        border: '1px solid #1e3358',
        borderRadius: 8,
        padding: 20,
      }}
    >
      <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
        Mission Package
      </div>
      <div className="grid grid-cols-2 gap-4 mb-5">
        <Stat icon={<HardDrive size={14} />} label="Package Size" value={formatBytes(pkg.size)} mono />
        <Stat icon={<Layers size={14} />} label="Vector Layers" value={String(pkg.vectorLayers)} mono />
        <Stat icon={<MapPin size={14} />} label="References" value={String(pkg.referenceCount)} mono />
        <Stat
          icon={<CheckCircle size={14} />}
          label="Drone Ready"
          value={pkg.droneReady ? 'YES' : 'NO'}
          mono
          valueColor={pkg.droneReady ? '#10B981' : '#EF4444'}
        />
      </div>
      <div style={{ fontSize: 11, color: '#475569', marginBottom: 16, fontFamily: 'monospace' }}>
        Compiled: {new Date(pkg.compiledAt).toLocaleString()}
      </div>
      <Button
        variant="primary"
        icon={<Download size={14} />}
        onClick={onDownload}
        className="w-full justify-center"
      >
        Download Package
      </Button>
      <div style={{ fontSize: 10, color: '#475569', textAlign: 'center', marginTop: 8 }}>
        Push to drone via USB or secure telemetry link
      </div>
    </div>
  )
}

const Stat: React.FC<{
  icon: React.ReactNode
  label: string
  value: string
  mono?: boolean
  valueColor?: string
}> = ({ icon, label, value, mono, valueColor }) => (
  <div
    style={{
      padding: '10px 12px',
      background: '#111e36',
      borderRadius: 6,
      border: '1px solid #1e3358',
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#475569', marginBottom: 4 }}>
      {icon}
      <span style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{label}</span>
    </div>
    <div
      className={mono ? 'font-mono' : ''}
      style={{ fontSize: 16, fontWeight: 700, color: valueColor ?? '#cbd5e1' }}
    >
      {value}
    </div>
  </div>
)
