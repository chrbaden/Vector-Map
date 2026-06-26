import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Navigation, Eye, EyeOff, ArrowRight } from 'lucide-react'
import { useAuthStore } from '../stores/useAuthStore'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'

const VectorMapMotif: React.FC = () => (
  <svg
    width="100%"
    height="100%"
    viewBox="0 0 600 800"
    preserveAspectRatio="xMidYMid slice"
    style={{ position: 'absolute', inset: 0, opacity: 0.18 }}
  >
    {/* Grid */}
    {Array.from({ length: 12 }, (_, i) => (
      <line key={`h${i}`} x1="0" y1={i * 70} x2="600" y2={i * 70} stroke="#00D4FF" strokeWidth="0.5" />
    ))}
    {Array.from({ length: 9 }, (_, i) => (
      <line key={`v${i}`} x1={i * 75} y1="0" x2={i * 75} y2="800" stroke="#00D4FF" strokeWidth="0.5" />
    ))}

    {/* Route lines */}
    <path d="M 50 400 C 150 350, 280 320, 380 360 C 450 385, 520 330, 570 300" stroke="#00D4FF" strokeWidth="2" fill="none" strokeDasharray="8 4" />
    <path d="M 30 500 C 120 480, 200 450, 300 460 C 400 470, 480 410, 560 380" stroke="#00D4FF" strokeWidth="1.5" fill="none" strokeDasharray="5 3" opacity="0.6" />

    {/* Corridor fill */}
    <path
      d="M 50 380 C 150 330, 280 300, 380 340 C 450 365, 520 310, 570 280
         L 570 320 C 520 350, 450 405, 380 380 C 280 340, 150 370, 50 420 Z"
      fill="rgba(0,212,255,0.08)"
    />

    {/* Node dots */}
    {[
      [50, 400], [150, 355], [280, 330], [380, 360], [520, 330], [570, 300],
      [100, 490], [220, 455], [320, 462], [460, 420], [540, 385],
    ].map(([cx, cy], i) => (
      <circle key={i} cx={cx} cy={cy} r={i % 3 === 0 ? 5 : 3} fill="#00D4FF" opacity={i % 3 === 0 ? 0.9 : 0.5} />
    ))}

    {/* Connection lines between nodes */}
    <line x1="50" y1="400" x2="100" y2="490" stroke="#00D4FF" strokeWidth="0.7" opacity="0.3" />
    <line x1="280" y1="330" x2="220" y2="455" stroke="#00D4FF" strokeWidth="0.7" opacity="0.3" />
    <line x1="380" y1="360" x2="460" y2="420" stroke="#00D4FF" strokeWidth="0.7" opacity="0.3" />

    {/* Altitude markers */}
    {[200, 250, 320].map((x, i) => (
      <g key={i}>
        <line x1={x} y1={150 + i * 40} x2={x} y2={170 + i * 40} stroke="#F59E0B" strokeWidth="1" opacity="0.6" />
        <circle cx={x} cy={145 + i * 40} r="2.5" fill="#F59E0B" opacity="0.6" />
      </g>
    ))}

    {/* Scan line animation hint */}
    <rect x="0" y="380" width="600" height="1" fill="#00D4FF" opacity="0.4" />
  </svg>
)

export const Login: React.FC = () => {
  const navigate = useNavigate()
  const { login } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) { setError('Please enter your credentials.'); return }
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch {
      setError('Authentication failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', height: '100vh', background: '#080d1a' }}>
      {/* Left hero */}
      <div
        style={{
          flex: 1,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          padding: 48,
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #080d1a 0%, #0d1526 50%, #111e36 100%)',
        }}
      >
        <VectorMapMotif />

        {/* Logo */}
        <div style={{ position: 'absolute', top: 40, left: 48, display: 'flex', alignItems: 'center', gap: 10, zIndex: 2 }}>
          <div style={{ width: 36, height: 36, background: '#00D4FF', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Navigation size={20} color="#080d1a" strokeWidth={2.5} />
          </div>
          <span style={{ fontSize: 20, fontWeight: 800, color: '#fff', letterSpacing: '-0.02em' }}>VectorNav</span>
        </div>

        {/* Hero text */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ fontSize: 11, letterSpacing: '0.15em', color: '#00D4FF', fontWeight: 600, textTransform: 'uppercase', marginBottom: 12 }}>
            Autonomous Navigation Platform
          </div>
          <h1 style={{ fontSize: 36, fontWeight: 800, color: '#fff', lineHeight: 1.15, margin: '0 0 16px', letterSpacing: '-0.02em' }}>
            Navigation that survives<br />
            <span style={{ color: '#00D4FF' }}>GNSS denial.</span>
          </h1>
          <p style={{ color: '#64748b', fontSize: 15, lineHeight: 1.6, maxWidth: 380 }}>
            Plan, compile, and review vector-map navigation missions for autonomous UAVs. Works entirely offline — no cloud link required in flight.
          </p>

          {/* Stats strip */}
          <div style={{ display: 'flex', gap: 32, marginTop: 32 }}>
            {[
              { value: '99.2%', label: 'Match rate' },
              { value: '<2m', label: 'Position error' },
              { value: '0 kbps', label: 'In-flight bandwidth' },
            ].map((s) => (
              <div key={s.label}>
                <div className="font-mono" style={{ fontSize: 20, fontWeight: 700, color: '#00D4FF' }}>{s.value}</div>
                <div style={{ fontSize: 11, color: '#475569', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right form */}
      <div
        style={{
          width: 440,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '48px 48px',
          background: '#0d1526',
          borderLeft: '1px solid #1e3358',
        }}
      >
        <div style={{ marginBottom: 32 }}>
          <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 700, color: '#fff' }}>Sign in</h2>
          <p style={{ margin: 0, fontSize: 14, color: '#475569' }}>Access your organisation's VectorNav instance</p>
        </div>

        {/* SSO */}
        <button
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            padding: '10px 16px',
            background: 'transparent',
            border: '1px solid #1e3358',
            borderRadius: 6,
            color: '#94a3b8',
            fontSize: 13,
            cursor: 'pointer',
            marginBottom: 20,
            transition: 'border-color 0.15s',
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.borderColor = '#334155')}
          onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.borderColor = '#1e3358')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <rect width="11" height="11" x="1" y="1" rx="1" fill="#4285F4" />
            <rect width="11" height="11" x="13" y="1" rx="1" fill="#34A853" />
            <rect width="11" height="11" x="1" y="13" rx="1" fill="#FBBC05" />
            <rect width="11" height="11" x="13" y="13" rx="1" fill="#EA4335" />
          </svg>
          Continue with SSO
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <div style={{ flex: 1, height: 1, background: '#1e3358' }} />
          <span style={{ fontSize: 11, color: '#334155' }}>or</span>
          <div style={{ flex: 1, height: 1, background: '#1e3358' }} />
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <Input
            label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ops@yourorg.com"
            autoComplete="email"
          />
          <div style={{ position: 'relative' }}>
            <Input
              label="Password"
              type={showPw ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              style={{
                position: 'absolute',
                right: 10,
                bottom: 8,
                background: 'none',
                border: 'none',
                color: '#475569',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>

          {error && (
            <div style={{ fontSize: 12, color: '#EF4444', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 5, padding: '8px 12px' }}>
              {error}
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            icon={<ArrowRight size={16} />}
            className="w-full justify-center mt-2"
          >
            Sign in
          </Button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 20 }}>
          <button
            style={{ background: 'none', border: 'none', color: '#475569', fontSize: 12, cursor: 'pointer' }}
          >
            Forgot password?
          </button>
          <button
            style={{ background: 'none', border: 'none', color: '#00D4FF', fontSize: 12, cursor: 'pointer' }}
          >
            Request access →
          </button>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 40, fontSize: 11, color: '#334155', textAlign: 'center' }}>
          VectorNav v2.4.1 · NordSpace Ops · Classification: RESTRICTED
        </div>
      </div>
    </div>
  )
}
