import React, { useEffect, useState } from 'react'
import { Search, RefreshCw, MapPin, Calendar, Database, Grid, List } from 'lucide-react'
import { getMapCoverage, formatBytes } from '../api/mock'
import type { MapArea } from '../types'
import { Button } from '../components/ui/Button'
import { Tag } from '../components/ui/Badge'

export const MapLibrary: React.FC = () => {
  const [areas, setAreas] = useState<MapArea[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('table')
  const [updating, setUpdating] = useState<string | null>(null)

  useEffect(() => {
    getMapCoverage().then((data) => {
      setAreas(data)
      setLoading(false)
    })
  }, [])

  const filtered = areas.filter(
    (a) =>
      a.name.toLowerCase().includes(search.toLowerCase()) ||
      a.tags.some((t) => t.includes(search.toLowerCase()))
  )

  const handleUpdate = async (id: string) => {
    setUpdating(id)
    await new Promise((r) => setTimeout(r, 1200))
    setAreas((prev) =>
      prev.map((a) =>
        a.id === id ? { ...a, freshness: new Date().toISOString().slice(0, 10) } : a
      )
    )
    setUpdating(null)
  }

  return (
    <div style={{ padding: '28px 32px', maxWidth: 1280, margin: '0 auto' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: '#fff', margin: 0 }}>Map Library</h1>
          <p style={{ fontSize: 13, color: '#475569', margin: '4px 0 0' }}>
            Manage reference vector data areas for offline navigation
          </p>
        </div>
        <Button variant="secondary" size="sm" icon={<RefreshCw size={13} />}>
          Sync all areas
        </Button>
      </div>

      {/* Coverage SVG overview */}
      <div
        style={{
          background: '#111e36',
          border: '1px solid #1e3358',
          borderRadius: 8,
          padding: 20,
          marginBottom: 24,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
          Coverage Map — UK Region
        </div>
        <svg width="100%" height="160" viewBox="0 0 800 160" preserveAspectRatio="xMidYMid meet">
          {/* Background grid */}
          {Array.from({ length: 9 }, (_, i) => (
            <line key={`h${i}`} x1="0" y1={i * 20} x2="800" y2={i * 20} stroke="#1e3358" strokeWidth="0.5" />
          ))}
          {Array.from({ length: 17 }, (_, i) => (
            <line key={`v${i}`} x1={i * 50} y1="0" x2={i * 50} y2="160" stroke="#1e3358" strokeWidth="0.5" />
          ))}

          {/* Coverage polygons (stylised) */}
          <rect x="120" y="60" width="200" height="70" rx="4" fill="rgba(0,212,255,0.12)" stroke="#00D4FF" strokeWidth="1" />
          <text x="220" y="100" textAnchor="middle" fill="#00D4FF" fontSize="9" fontFamily="monospace">Thames Valley</text>

          <rect x="350" y="80" width="180" height="60" rx="4" fill="rgba(0,212,255,0.09)" stroke="#00D4FF" strokeWidth="1" strokeDasharray="3 2" />
          <text x="440" y="114" textAnchor="middle" fill="#00D4FF" fontSize="9" fontFamily="monospace">South Downs</text>

          <rect x="150" y="10" width="220" height="55" rx="4" fill="rgba(0,212,255,0.15)" stroke="#00D4FF" strokeWidth="1" />
          <text x="260" y="40" textAnchor="middle" fill="#00D4FF" fontSize="9" fontFamily="monospace">Midlands Grid</text>

          <rect x="550" y="20" width="200" height="80" rx="4" fill="rgba(0,212,255,0.06)" stroke="#64748b" strokeWidth="1" strokeDasharray="4 3" />
          <text x="650" y="64" textAnchor="middle" fill="#64748b" fontSize="9" fontFamily="monospace">Scottish Highlands</text>

          <rect x="580" y="100" width="180" height="50" rx="4" fill="rgba(0,212,255,0.1)" stroke="#00D4FF" strokeWidth="1" />
          <text x="670" y="128" textAnchor="middle" fill="#00D4FF" fontSize="9" fontFamily="monospace">North Sea Coastal</text>
        </svg>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3 mb-4">
        <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#475569' }} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search areas or tags…"
            style={{
              width: '100%',
              paddingLeft: 32,
              paddingRight: 12,
              paddingTop: 8,
              paddingBottom: 8,
              background: '#111e36',
              border: '1px solid #1e3358',
              borderRadius: 6,
              color: '#cbd5e1',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </div>
        <div style={{ display: 'flex', gap: 4, background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, padding: 2 }}>
          <button
            onClick={() => setViewMode('table')}
            style={{ padding: '4px 8px', borderRadius: 4, background: viewMode === 'table' ? '#1e3358' : 'none', border: 'none', color: viewMode === 'table' ? '#00D4FF' : '#475569', cursor: 'pointer' }}
          >
            <List size={14} />
          </button>
          <button
            onClick={() => setViewMode('grid')}
            style={{ padding: '4px 8px', borderRadius: 4, background: viewMode === 'grid' ? '#1e3358' : 'none', border: 'none', color: viewMode === 'grid' ? '#00D4FF' : '#475569', cursor: 'pointer' }}
          >
            <Grid size={14} />
          </button>
        </div>
        <span style={{ fontSize: 12, color: '#475569' }}>{filtered.length} areas</span>
      </div>

      {loading ? (
        <LoadingSkeleton />
      ) : viewMode === 'table' ? (
        <TableView areas={filtered} onUpdate={handleUpdate} updating={updating} />
      ) : (
        <GridView areas={filtered} onUpdate={handleUpdate} updating={updating} />
      )}
    </div>
  )
}

const TableView: React.FC<{ areas: MapArea[]; onUpdate: (id: string) => void; updating: string | null }> = ({ areas, onUpdate, updating }) => (
  <div style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 8, overflow: 'hidden' }}>
    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
      <thead>
        <tr style={{ borderBottom: '1px solid #1e3358' }}>
          {['Area Name', 'Bounds', 'Size', 'Features', 'Freshness', 'Tags', ''].map((h) => (
            <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 11, color: '#475569', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {areas.map((area) => {
          const fresh = new Date(area.freshness)
          const daysSince = Math.floor((Date.now() - fresh.getTime()) / 86400000)
          const freshnessColor = daysSince < 30 ? '#10B981' : daysSince < 90 ? '#F59E0B' : '#EF4444'

          return (
            <tr key={area.id} style={{ borderBottom: '1px solid #0d1526' }}>
              <td style={{ padding: '12px 16px' }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: '#cbd5e1' }}>{area.name}</div>
                <div className="font-mono" style={{ fontSize: 10, color: '#334155', marginTop: 2 }}>{area.id}</div>
              </td>
              <td style={{ padding: '12px 16px' }}>
                <div className="font-mono" style={{ fontSize: 11, color: '#64748b' }}>
                  {area.bounds[0].lat.toFixed(1)}°, {area.bounds[0].lng.toFixed(1)}°
                </div>
                <div className="font-mono" style={{ fontSize: 11, color: '#64748b' }}>
                  → {area.bounds[1].lat.toFixed(1)}°, {area.bounds[1].lng.toFixed(1)}°
                </div>
              </td>
              <td style={{ padding: '12px 16px' }}>
                <span className="font-mono" style={{ fontSize: 12, color: '#94a3b8' }}>{formatBytes(area.sizeBytes)}</span>
              </td>
              <td style={{ padding: '12px 16px' }}>
                <span className="font-mono" style={{ fontSize: 12, color: '#94a3b8' }}>{area.featureCount.toLocaleString()}</span>
              </td>
              <td style={{ padding: '12px 16px' }}>
                <span className="font-mono" style={{ fontSize: 11, color: freshnessColor }}>{area.freshness}</span>
                <div style={{ fontSize: 10, color: '#334155', marginTop: 1 }}>{daysSince}d ago</div>
              </td>
              <td style={{ padding: '12px 16px' }}>
                <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                  {area.tags.map((t) => <Tag key={t}>{t}</Tag>)}
                </div>
              </td>
              <td style={{ padding: '12px 16px' }}>
                <Button
                  variant="ghost"
                  size="sm"
                  icon={<RefreshCw size={12} />}
                  loading={updating === area.id}
                  onClick={() => onUpdate(area.id)}
                >
                  Update
                </Button>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  </div>
)

const GridView: React.FC<{ areas: MapArea[]; onUpdate: (id: string) => void; updating: string | null }> = ({ areas, onUpdate, updating }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
    {areas.map((area) => {
      const fresh = new Date(area.freshness)
      const daysSince = Math.floor((Date.now() - fresh.getTime()) / 86400000)
      const freshnessColor = daysSince < 30 ? '#10B981' : daysSince < 90 ? '#F59E0B' : '#EF4444'

      return (
        <div key={area.id} style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#cbd5e1', marginBottom: 8 }}>{area.name}</div>
          <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
            <StatChip icon={<Database size={11} />} value={formatBytes(area.sizeBytes)} />
            <StatChip icon={<MapPin size={11} />} value={`${area.featureCount} features`} />
          </div>
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 10 }}>
            {area.tags.map((t) => <Tag key={t}>{t}</Tag>)}
          </div>
          <div className="flex items-center justify-between">
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: freshnessColor }}>
              <Calendar size={11} />
              <span className="font-mono">{area.freshness}</span>
            </div>
            <Button variant="ghost" size="sm" icon={<RefreshCw size={12} />} loading={updating === area.id} onClick={() => onUpdate(area.id)}>
              Update
            </Button>
          </div>
        </div>
      )
    })}
  </div>
)

const StatChip: React.FC<{ icon: React.ReactNode; value: string }> = ({ icon, value }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#0d1526', border: '1px solid #1e3358', borderRadius: 4, padding: '3px 7px', fontSize: 11, color: '#64748b' }}>
    {icon}
    <span className="font-mono">{value}</span>
  </div>
)

const LoadingSkeleton: React.FC = () => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
    {Array.from({ length: 4 }, (_, i) => (
      <div key={i} style={{ height: 52, background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, opacity: 0.5 }} />
    ))}
  </div>
)
