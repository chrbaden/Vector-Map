import React, { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Activity, Plane, TrendingUp, Database, ArrowRight, Navigation, Map, BookOpen } from 'lucide-react'
import { getMissions } from '../api/mock'
import { useMissionStore } from '../stores/useMissionStore'
import { useAuthStore } from '../stores/useAuthStore'
import { MissionCard } from '../components/mission/MissionCard'
import { Button } from '../components/ui/Button'

export const Dashboard: React.FC = () => {
  const navigate = useNavigate()
  const { missions, setMissions } = useMissionStore()
  const { user } = useAuthStore()

  useEffect(() => {
    getMissions().then(setMissions)
  }, [setMissions])

  const avgConfidence = missions.length
    ? Math.round(missions.reduce((s, m) => s + m.confidence, 0) / missions.length)
    : 0
  const flown = missions.filter((m) => m.status === 'Flown' || m.status === 'Reviewed').length

  return (
    <div style={{ padding: '32px 32px', maxWidth: 1280, margin: '0 auto' }}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div style={{ fontSize: 11, color: '#475569', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>
            {user?.org}
          </div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#fff', margin: 0 }}>
            Operations Dashboard
          </h1>
        </div>
        <Button
          variant="primary"
          size="md"
          icon={<Plus size={15} />}
          onClick={() => navigate('/planner')}
        >
          Plan new mission
        </Button>
      </div>

      {/* KPI strip */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 16,
          marginBottom: 32,
        }}
      >
        {[
          { label: 'Total Missions', value: missions.length, icon: <Activity size={18} />, mono: true },
          { label: 'Missions Flown', value: flown, icon: <Plane size={18} />, mono: true },
          { label: 'Avg Route Confidence', value: `${avgConfidence}%`, icon: <TrendingUp size={18} />, mono: true, color: avgConfidence >= 71 ? '#10B981' : avgConfidence >= 41 ? '#F59E0B' : '#EF4444' },
          { label: 'Reference Features', value: '2,847', icon: <Database size={18} />, mono: true },
        ].map((kpi) => (
          <div
            key={kpi.label}
            style={{
              background: '#111e36',
              border: '1px solid #1e3358',
              borderRadius: 8,
              padding: '16px 20px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 11, color: '#475569', fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                {kpi.label}
              </span>
              <span style={{ color: '#334155' }}>{kpi.icon}</span>
            </div>
            <div
              className={kpi.mono ? 'font-mono' : ''}
              style={{ fontSize: 28, fontWeight: 700, color: kpi.color ?? '#cbd5e1', lineHeight: 1 }}
            >
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* Quick nav */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
        {[
          { label: 'Plan Mission', icon: <Navigation size={16} />, path: '/planner', accent: true },
          { label: 'Map Library', icon: <Map size={16} />, path: '/library' },
          { label: 'Flight Review', icon: <BookOpen size={16} />, path: '/review' },
        ].map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 16px',
              background: item.accent ? 'rgba(0,212,255,0.08)' : '#111e36',
              border: `1px solid ${item.accent ? 'rgba(0,212,255,0.3)' : '#1e3358'}`,
              borderRadius: 6,
              color: item.accent ? '#00D4FF' : '#94a3b8',
              fontSize: 13,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {item.icon}
            {item.label}
            <ArrowRight size={13} style={{ marginLeft: 4 }} />
          </button>
        ))}
      </div>

      {/* Missions grid */}
      <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h2 style={{ fontSize: 16, fontWeight: 600, color: '#cbd5e1', margin: 0 }}>
          Recent Missions
        </h2>
        <span style={{ fontSize: 12, color: '#475569' }}>{missions.length} missions</span>
      </div>

      {missions.length === 0 ? (
        <EmptyState onPlan={() => navigate('/planner')} />
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 16,
          }}
        >
          {missions.map((m) => (
            <MissionCard key={m.id} mission={m} />
          ))}
        </div>
      )}
    </div>
  )
}

const EmptyState: React.FC<{ onPlan: () => void }> = ({ onPlan }) => (
  <div
    style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 20px',
      background: '#111e36',
      border: '1px dashed #1e3358',
      borderRadius: 8,
    }}
  >
    <div
      style={{
        width: 56,
        height: 56,
        background: 'rgba(0,212,255,0.08)',
        border: '1px solid rgba(0,212,255,0.2)',
        borderRadius: 12,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
      }}
    >
      <Navigation size={24} color="#00D4FF" />
    </div>
    <h3 style={{ fontSize: 16, fontWeight: 600, color: '#cbd5e1', margin: '0 0 8px' }}>
      No missions yet
    </h3>
    <p style={{ fontSize: 14, color: '#475569', textAlign: 'center', margin: '0 0 24px', maxWidth: 300 }}>
      Plan your first GNSS-denied navigation mission using the guided planner workflow.
    </p>
    <Button variant="primary" icon={<Plus size={15} />} onClick={onPlan}>
      Plan new mission
    </Button>
  </div>
)
