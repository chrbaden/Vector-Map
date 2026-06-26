import React from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { Navigation, LayoutDashboard, Map, BookOpen, Settings, LogOut, Plus } from 'lucide-react'
import { useAuthStore } from '../../stores/useAuthStore'

const NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: <LayoutDashboard size={15} /> },
  { path: '/planner', label: 'Planner', icon: <Navigation size={15} /> },
  { path: '/library', label: 'Map Library', icon: <Map size={15} /> },
  { path: '/review', label: 'Flight Review', icon: <BookOpen size={15} /> },
  { path: '/settings', label: 'Settings', icon: <Settings size={15} /> },
]

export const TopBar: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuthStore()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <header
      style={{
        background: '#0d1526',
        borderBottom: '1px solid #1e3358',
        display: 'flex',
        alignItems: 'center',
        height: 52,
        padding: '0 20px',
        gap: 0,
        flexShrink: 0,
        position: 'sticky',
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <div
        onClick={() => navigate('/')}
        style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, marginRight: 32 }}
      >
        <div
          style={{
            width: 28,
            height: 28,
            background: '#00D4FF',
            borderRadius: 6,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Navigation size={16} color="#080d1a" strokeWidth={2.5} />
        </div>
        <span style={{ fontSize: 15, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>
          VectorNav
        </span>
      </div>

      {/* Nav */}
      <nav style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
        {NAV_ITEMS.map((item) => {
          const active = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path))
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                padding: '6px 12px',
                background: 'none',
                border: 'none',
                borderRadius: 5,
                cursor: 'pointer',
                color: active ? '#00D4FF' : '#64748b',
                fontSize: 13,
                fontWeight: active ? 600 : 400,
                transition: 'all 0.15s',
                backgroundColor: active ? 'rgba(0,212,255,0.08)' : 'transparent',
              }}
              onMouseEnter={(e) => {
                if (!active) (e.currentTarget as HTMLButtonElement).style.color = '#94a3b8'
              }}
              onMouseLeave={(e) => {
                if (!active) (e.currentTarget as HTMLButtonElement).style.color = '#64748b'
              }}
            >
              {item.icon}
              {item.label}
            </button>
          )
        })}
      </nav>

      {/* Right side */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={() => navigate('/planner')}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '6px 14px',
            background: '#00D4FF',
            border: 'none',
            borderRadius: 5,
            color: '#080d1a',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          <Plus size={13} strokeWidth={3} />
          New Mission
        </button>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 12, borderLeft: '1px solid #1e3358' }}>
          <div
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              background: '#162644',
              border: '1px solid #1e3358',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 11,
              fontWeight: 700,
              color: '#00D4FF',
            }}
          >
            {user?.name.charAt(0) ?? 'U'}
          </div>
          <div style={{ lineHeight: 1.2 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: '#cbd5e1' }}>{user?.name}</div>
            <div style={{ fontSize: 10, color: '#475569' }}>{user?.org}</div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', padding: 4 }}
          >
            <LogOut size={14} />
          </button>
        </div>
      </div>
    </header>
  )
}
