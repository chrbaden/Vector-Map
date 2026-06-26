import React, { useState } from 'react'
import { Save, Plus, Trash2, Camera, Cpu } from 'lucide-react'
import { Button } from '../components/ui/Button'
import { Input, Select } from '../components/ui/Input'
import type { DroneProfile } from '../types'

const TABS = ['Organisation', 'Team', 'Drone Profiles', 'Map Sources', 'Preferences'] as const
type Tab = typeof TABS[number]

const MOCK_DRONES: DroneProfile[] = [
  { id: 'DP-001', name: 'Hawk-XR Survey', camera: 'Sony A7R IV', focalLength: 35, sensorWidth: 35.7, imu: 'Vectornav VN-200', thermal: false, maxAltitude: 500 },
  { id: 'DP-002', name: 'Sentinel-T Thermal', camera: 'FLIR Vue Pro R', focalLength: 19, sensorWidth: 10.88, imu: 'SBG Ellipse-D', thermal: true, maxAltitude: 300 },
]

export const Settings: React.FC = () => {
  const [tab, setTab] = useState<Tab>('Organisation')
  const [saved, setSaved] = useState(false)
  const [darkMode, setDarkMode] = useState(true)

  const handleSave = async () => {
    await new Promise((r) => setTimeout(r, 600))
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 52px)' }}>
      {/* Tab sidebar */}
      <div style={{ width: 200, borderRight: '1px solid #1e3358', background: '#0d1526', padding: '20px 0' }}>
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            style={{
              display: 'block',
              width: '100%',
              textAlign: 'left',
              padding: '10px 20px',
              background: tab === t ? 'rgba(0,212,255,0.08)' : 'none',
              border: 'none',
              borderLeft: tab === t ? '2px solid #00D4FF' : '2px solid transparent',
              color: tab === t ? '#00D4FF' : '#64748b',
              fontSize: 13,
              fontWeight: tab === t ? 600 : 400,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '28px 32px', maxWidth: 700 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: '#fff', margin: 0 }}>{tab}</h2>
          <Button variant="primary" size="sm" icon={<Save size={13} />} onClick={handleSave}>
            {saved ? 'Saved ✓' : 'Save changes'}
          </Button>
        </div>

        {tab === 'Organisation' && <OrgTab />}
        {tab === 'Team' && <TeamTab />}
        {tab === 'Drone Profiles' && <DroneProfilesTab />}
        {tab === 'Map Sources' && <MapSourcesTab />}
        {tab === 'Preferences' && <PreferencesTab darkMode={darkMode} onToggleDark={() => setDarkMode(!darkMode)} />}
      </div>
    </div>
  )
}

const OrgTab: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    <Input label="Organisation Name" defaultValue="NordSpace Ops" />
    <Input label="Primary Contact Email" defaultValue="ops@nord-space.com" />
    <Input label="Classification Level" defaultValue="RESTRICTED" />
    <Input label="VectorNav Instance URL" defaultValue="https://vnav.nord-space.com" mono />
    <div>
      <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 8 }}>
        Licence
      </div>
      <div style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, padding: 14 }}>
        <div className="flex items-center justify-between mb-2">
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Plan</span>
          <span style={{ fontSize: 12, color: '#00D4FF', fontWeight: 600 }}>Enterprise</span>
        </div>
        <div className="flex items-center justify-between mb-2">
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Seats</span>
          <span className="font-mono" style={{ fontSize: 12, color: '#cbd5e1' }}>8 / 25</span>
        </div>
        <div className="flex items-center justify-between">
          <span style={{ fontSize: 12, color: '#94a3b8' }}>Renews</span>
          <span className="font-mono" style={{ fontSize: 12, color: '#cbd5e1' }}>2027-01-01</span>
        </div>
      </div>
    </div>
  </div>
)

const TeamTab: React.FC = () => {
  const members = [
    { name: 'Alex Chen', email: 'a.chen@nord-space.com', role: 'Admin', status: 'Active' },
    { name: 'Priya Sharma', email: 'p.sharma@nord-space.com', role: 'Operator', status: 'Active' },
    { name: 'Marcus Webb', email: 'm.webb@nord-space.com', role: 'Analyst', status: 'Active' },
    { name: 'Sarah O\'Neill', email: 's.oneill@nord-space.com', role: 'Operator', status: 'Invited' },
  ]
  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="secondary" size="sm" icon={<Plus size={13} />}>Invite member</Button>
      </div>
      <div style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 8, overflow: 'hidden' }}>
        {members.map((m, i) => (
          <div key={m.email} style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', borderBottom: i < members.length - 1 ? '1px solid #0d1526' : 'none' }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#162644', border: '1px solid #1e3358', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#00D4FF', marginRight: 12 }}>
              {m.name.charAt(0)}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#cbd5e1' }}>{m.name}</div>
              <div style={{ fontSize: 11, color: '#475569' }}>{m.email}</div>
            </div>
            <span style={{ fontSize: 11, color: '#64748b', marginRight: 12 }}>{m.role}</span>
            <span style={{ fontSize: 11, color: m.status === 'Active' ? '#10B981' : '#F59E0B', fontWeight: 600 }}>{m.status}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

const DroneProfilesTab: React.FC = () => {
  const [profiles] = useState<DroneProfile[]>(MOCK_DRONES)
  return (
    <div>
      <div style={{ marginBottom: 16, display: 'flex', justifyContent: 'flex-end' }}>
        <Button variant="secondary" size="sm" icon={<Plus size={13} />}>Add profile</Button>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {profiles.map((p) => (
          <div key={p.id} style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 8, padding: 16 }}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#cbd5e1', marginBottom: 2 }}>{p.name}</div>
                <div className="font-mono" style={{ fontSize: 10, color: '#334155' }}>{p.id}</div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {p.thermal && (
                  <span style={{ fontSize: 10, color: '#F59E0B', background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 3, padding: '2px 6px', fontWeight: 600 }}>
                    THERMAL
                  </span>
                )}
                <button style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', opacity: 0.6 }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {[
                { label: 'Camera', value: p.camera, icon: <Camera size={11} /> },
                { label: 'IMU', value: p.imu, icon: <Cpu size={11} /> },
                { label: 'Focal Length', value: `${p.focalLength}mm` },
                { label: 'Sensor Width', value: `${p.sensorWidth}mm` },
                { label: 'Max Altitude', value: `${p.maxAltitude}m AGL` },
              ].map((row) => (
                <div key={row.label} style={{ fontSize: 11 }}>
                  <span style={{ color: '#475569' }}>{row.label}: </span>
                  <span className="font-mono" style={{ color: '#94a3b8' }}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

const MapSourcesTab: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
    {[
      { name: 'OS OpenData Vector Tiles', url: 'https://api.os.uk/maps/vector/v1/vts', status: 'Connected', lastSync: '2026-06-24' },
      { name: 'OpenStreetMap Overpass', url: 'https://overpass-api.de/api/interpreter', status: 'Connected', lastSync: '2026-06-23' },
      { name: 'Terrain Elevation (SRTM)', url: 'https://s3.amazonaws.com/elevation-tiles-prod', status: 'Degraded', lastSync: '2026-06-19' },
    ].map((src) => (
      <div key={src.name} style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, padding: 14 }}>
        <div className="flex items-start justify-between mb-2">
          <div style={{ fontSize: 13, fontWeight: 500, color: '#cbd5e1' }}>{src.name}</div>
          <span style={{ fontSize: 11, color: src.status === 'Connected' ? '#10B981' : '#F59E0B', fontWeight: 600 }}>
            ● {src.status}
          </span>
        </div>
        <div className="font-mono" style={{ fontSize: 11, color: '#334155', marginBottom: 6 }}>{src.url}</div>
        <div style={{ fontSize: 11, color: '#475569' }}>Last sync: <span className="font-mono">{src.lastSync}</span></div>
      </div>
    ))}
  </div>
)

const PreferencesTab: React.FC<{ darkMode: boolean; onToggleDark: () => void }> = ({ darkMode, onToggleDark }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
    <div>
      <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 12 }}>
        Appearance
      </div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #1e3358' }}>
        <div>
          <div style={{ fontSize: 13, color: '#cbd5e1', fontWeight: 500 }}>Dark theme</div>
          <div style={{ fontSize: 11, color: '#475569' }}>Aerospace mission-control dark mode</div>
        </div>
        <button
          onClick={onToggleDark}
          style={{
            width: 44,
            height: 24,
            borderRadius: 12,
            background: darkMode ? '#00D4FF' : '#1e3358',
            border: 'none',
            cursor: 'pointer',
            position: 'relative',
            transition: 'background 0.2s',
          }}
        >
          <div style={{
            width: 18,
            height: 18,
            borderRadius: '50%',
            background: '#080d1a',
            position: 'absolute',
            top: 3,
            left: darkMode ? 23 : 3,
            transition: 'left 0.2s',
          }} />
        </button>
      </div>
    </div>
    <div>
      <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 12 }}>
        Units
      </div>
      <Select label="Coordinate Format" defaultValue="dd">
        <option value="dd">Decimal Degrees (DD.DDDDD)</option>
        <option value="dms">Degrees Minutes Seconds</option>
        <option value="mgrs">MGRS</option>
      </Select>
    </div>
    <div>
      <Select label="Altitude Reference" defaultValue="agl">
        <option value="agl">AGL (Above Ground Level)</option>
        <option value="amsl">AMSL (Above Mean Sea Level)</option>
      </Select>
    </div>
    <div>
      <Select label="Distance Units" defaultValue="metric">
        <option value="metric">Metric (km, m)</option>
        <option value="imperial">Imperial (mi, ft)</option>
        <option value="nautical">Nautical (NM)</option>
      </Select>
    </div>
  </div>
)
