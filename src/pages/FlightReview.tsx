import React, { useState } from 'react'
import { Upload, CheckCircle, XCircle, TrendingUp } from 'lucide-react'
import { FlightPathOverlay } from '../components/map/FlightPathOverlay'
import { ConfidenceBar } from '../components/ui/ConfidenceBar'
import { getMissions, importFlightLog } from '../api/mock'
import type { FlightReview as FlightReviewType, Mission } from '../types'
import { confidenceColor } from '../api/mock'

export const FlightReview: React.FC = () => {
  const [missions, setMissions] = useState<Mission[]>([])
  const [selectedId, setSelectedId] = useState<string>('')
  const [review, setReview] = useState<FlightReviewType | null>(null)
  const [loading, setLoading] = useState(false)

  const loadMissions = async () => {
    const data = await getMissions()
    setMissions(data.filter((m) => m.status === 'Flown' || m.status === 'Reviewed'))
  }

  React.useEffect(() => {
    loadMissions()
  }, [])

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setLoading(true)
    const data = await importFlightLog(file)
    setReview(data)
    setLoading(false)
  }

  const handleMockLoad = async () => {
    setLoading(true)
    const file = new File(['mock'], 'flight_log.json', { type: 'application/json' })
    const data = await importFlightLog(file)
    setReview(data)
    setLoading(false)
  }

  return (
    <div style={{ display: 'flex', height: 'calc(100vh - 52px)' }}>
      {/* Left panel */}
      <div style={{ width: 360, borderRight: '1px solid #1e3358', display: 'flex', flexDirection: 'column', overflowY: 'auto', background: '#0d1526' }}>
        <div style={{ padding: '20px 20px 12px' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#fff', margin: '0 0 4px' }}>Flight Review</h2>
          <p style={{ fontSize: 12, color: '#475569', margin: 0 }}>Analyse match outcomes from flight log</p>
        </div>

        <div style={{ padding: '0 20px 20px' }}>
          {/* Mission selector */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
              Select Mission
            </label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              style={{ width: '100%', padding: '8px 12px', background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, color: '#cbd5e1', fontSize: 13, outline: 'none' }}
            >
              <option value="">-- Select a mission --</option>
              {missions.map((m) => (
                <option key={m.id} value={m.id}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Import */}
          <div style={{ background: '#111e36', border: '1px dashed #1e3358', borderRadius: 6, padding: 16, textAlign: 'center', marginBottom: 12 }}>
            <Upload size={24} color="#334155" style={{ margin: '0 auto 8px' }} />
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>Import flight log (.json, .csv, .kml)</div>
            <label style={{ cursor: 'pointer' }}>
              <input type="file" accept=".json,.csv,.kml" onChange={handleImport} style={{ display: 'none' }} />
              <span style={{ fontSize: 12, color: '#00D4FF', textDecoration: 'underline' }}>Browse file</span>
            </label>
            <span style={{ fontSize: 12, color: '#334155' }}> or </span>
            <button onClick={handleMockLoad} style={{ background: 'none', border: 'none', color: '#00D4FF', fontSize: 12, textDecoration: 'underline', cursor: 'pointer' }}>
              load demo
            </button>
          </div>

          {loading && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: '#64748b', padding: '8px 0' }}>
              <div style={{ width: 16, height: 16, border: '2px solid #1e3358', borderTop: '2px solid #00D4FF', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
              Processing flight log…
            </div>
          )}
        </div>

        {review && (
          <div style={{ padding: '0 20px', flex: 1 }}>
            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
              <StatCard label="Match Rate" value={`${review.matchRate}%`} color={confidenceColor(review.matchRate)} />
              <StatCard label="Matched" value={`${review.matchedFeatures}/${review.totalFeatures}`} />
            </div>

            {/* Feedback loop banner */}
            <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 6, padding: '10px 12px', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <TrendingUp size={13} color="#10B981" />
                <span style={{ fontSize: 12, fontWeight: 600, color: '#10B981' }}>Feedback loop active</span>
              </div>
              <div style={{ fontSize: 11, color: '#64748b' }}>
                {review.feedbackCount} outcomes fed back — planner accuracy improving
              </div>
            </div>

            {/* Feature outcomes */}
            <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 8 }}>
              Feature Outcomes
            </div>
            <div style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 480px)' }}>
              {review.matchOutcomes.map((outcome) => (
                <div
                  key={outcome.featureId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '8px 10px',
                    background: '#111e36',
                    border: `1px solid ${outcome.matched ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`,
                    borderRadius: 5,
                    marginBottom: 5,
                  }}
                >
                  {outcome.matched ? (
                    <CheckCircle size={14} color="#10B981" style={{ flexShrink: 0 }} />
                  ) : (
                    <XCircle size={14} color="#EF4444" style={{ flexShrink: 0 }} />
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 12, fontWeight: 500, color: '#cbd5e1' }}>{outcome.featureName}</div>
                    <div style={{ fontSize: 10, color: '#475569' }}>
                      {outcome.featureType.replace('_', ' ')}
                      {outcome.deviation ? ` · ${outcome.deviation}m deviation` : ''}
                    </div>
                  </div>
                  <ConfidenceBar score={outcome.confidence} size="sm" showLabel={false} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Map */}
      <div style={{ flex: 1, position: 'relative' }}>
        {review ? (
          <FlightPathOverlay
            plannedPath={review.plannedPath}
            actualPath={review.actualPath}
            matchOutcomes={review.matchOutcomes}
            className=""
          />
        ) : (
          <EmptyMap />
        )}

        {review && (
          <div
            style={{
              position: 'absolute',
              bottom: 20,
              right: 20,
              background: 'rgba(13,21,38,0.92)',
              border: '1px solid #1e3358',
              borderRadius: 6,
              padding: '10px 14px',
              backdropFilter: 'blur(4px)',
              fontSize: 11,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <div style={{ width: 20, height: 2, background: '#00D4FF', borderRadius: 1 }} />
              <span style={{ color: '#94a3b8' }}>Planned path</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <div style={{ width: 20, height: 2, background: '#F59E0B', borderRadius: 1 }} />
              <span style={{ color: '#94a3b8' }}>Actual path</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10B981' }} />
              <span style={{ color: '#94a3b8' }}>Matched reference</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#EF4444' }} />
              <span style={{ color: '#94a3b8' }}>Failed reference</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const StatCard: React.FC<{ label: string; value: string; color?: string }> = ({ label, value, color }) => (
  <div style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, padding: '10px 12px' }}>
    <div style={{ fontSize: 10, color: '#475569', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>{label}</div>
    <div className="font-mono" style={{ fontSize: 20, fontWeight: 700, color: color ?? '#cbd5e1' }}>{value}</div>
  </div>
)

const EmptyMap: React.FC = () => (
  <div style={{ width: '100%', height: '100%', background: '#080d1a', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
    <svg width="200" height="200" viewBox="0 0 200 200" style={{ opacity: 0.15 }}>
      {Array.from({ length: 6 }, (_, i) => (
        <line key={`h${i}`} x1="0" y1={i * 40} x2="200" y2={i * 40} stroke="#00D4FF" strokeWidth="0.5" />
      ))}
      {Array.from({ length: 6 }, (_, i) => (
        <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="200" stroke="#00D4FF" strokeWidth="0.5" />
      ))}
      <path d="M 20 100 C 60 80, 120 110, 180 80" fill="none" stroke="#00D4FF" strokeWidth="2" strokeDasharray="6 3" />
    </svg>
    <div style={{ fontSize: 14, color: '#334155', marginTop: 16 }}>Import a flight log to begin review</div>
  </div>
)
