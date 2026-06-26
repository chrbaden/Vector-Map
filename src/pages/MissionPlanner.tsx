import React, { useState, useCallback } from 'react'
import { ChevronLeft, ChevronRight, RotateCcw, MapPin, Cpu, Package } from 'lucide-react'
import { StepWizard } from '../components/mission/StepWizard'
import { MapContainer } from '../components/map/MapContainer'
import { FeatureSuggestionItem } from '../components/mission/FeatureSuggestionItem'
import { CoverageGapAlert } from '../components/mission/CoverageGapAlert'
import { PackageStats } from '../components/mission/PackageStats'
import { ConfidenceBar } from '../components/ui/ConfidenceBar'
import { Button } from '../components/ui/Button'
import { Input, Select, Slider } from '../components/ui/Input'
import { useMissionStore } from '../stores/useMissionStore'
import type { MissionState } from '../stores/useMissionStore'
import { useMapStore } from '../stores/useMapStore'
import { analyseRoute, compileMission } from '../api/mock'
import type { Coordinate, PlannerStep } from '../types'

export const MissionPlanner: React.FC = () => {
  const store = useMissionStore()
  const mapStore = useMapStore()

  const [panelOpen, setPanelOpen] = useState(true)

  const handleNext = () => {
    if (store.currentStep < 7) store.setStep((store.currentStep + 1) as PlannerStep)
  }
  const handleBack = () => {
    if (store.currentStep > 1) store.setStep((store.currentStep - 1) as PlannerStep)
  }

  const handleMapClick = useCallback(
    (coord: Coordinate) => {
      if (store.currentStep === 1) {
        if (!store.plan.start) {
          store.updatePlan({ start: coord })
        } else if (!store.plan.end) {
          store.updatePlan({ end: coord })
        }
      }
    },
    [store]
  )

  const handleAnalyse = async () => {
    store.setAnalysing(true)
    store.setAnalysisProgress(0)

    const intervals = [10, 25, 45, 68, 85, 95]
    for (const p of intervals) {
      await new Promise((r) => setTimeout(r, 200))
      store.setAnalysisProgress(p)
    }

    const features = await analyseRoute(store.plan)
    store.setFeatures(features)
    store.setAnalysisProgress(100)
    store.setAnalysing(false)
    store.setStep(5)
  }

  const handleCompile = async () => {
    const pkg = await compileMission(store.plan)
    store.setCompiledPackage(pkg)
  }

  const confidence = store.routeConfidence()
  const gaps = store.coverageGaps()

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 52px)' }}>
      <StepWizard currentStep={store.currentStep} onStepClick={(s) => store.setStep(s)} />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        {/* Map */}
        <div style={{ flex: 1, position: 'relative' }}>
          {store.currentStep === 7 ? (
            <DronePreview plan={store.plan} confidence={confidence} />
          ) : (
            <MapContainer
              center={mapStore.center}
              zoom={mapStore.zoom}
              onMapClick={handleMapClick}
              startPoint={store.plan.start}
              endPoint={store.plan.end}
              features={store.currentStep >= 4 ? store.plan.features : []}
              hoveredFeatureId={mapStore.hoveredFeatureId}
              onFeatureHover={mapStore.setHoveredFeature}
              style={{ height: '100%' }}
            />
          )}

          {/* Map hint overlay */}
          {store.currentStep === 1 && !store.plan.start && (
            <div
              style={{
                position: 'absolute',
                bottom: 24,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(13,21,38,0.9)',
                border: '1px solid #1e3358',
                borderRadius: 6,
                padding: '8px 16px',
                fontSize: 12,
                color: '#94a3b8',
                backdropFilter: 'blur(4px)',
                whiteSpace: 'nowrap',
              }}
            >
              <MapPin size={12} style={{ display: 'inline', marginRight: 6, color: '#10B981' }} />
              Click map to set start point (A)
            </div>
          )}
          {store.currentStep === 1 && store.plan.start && !store.plan.end && (
            <div
              style={{
                position: 'absolute',
                bottom: 24,
                left: '50%',
                transform: 'translateX(-50%)',
                background: 'rgba(13,21,38,0.9)',
                border: '1px solid #1e3358',
                borderRadius: 6,
                padding: '8px 16px',
                fontSize: 12,
                color: '#94a3b8',
                backdropFilter: 'blur(4px)',
                whiteSpace: 'nowrap',
              }}
            >
              <MapPin size={12} style={{ display: 'inline', marginRight: 6, color: '#00D4FF' }} />
              Click map to set end point (B)
            </div>
          )}
        </div>

        {/* Side panel */}
        <div
          style={{
            width: panelOpen ? 380 : 0,
            transition: 'width 0.2s ease',
            overflow: 'hidden',
            borderLeft: '1px solid #1e3358',
            background: '#0d1526',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
            <StepContent
              step={store.currentStep}
              store={store}
              onAnalyse={handleAnalyse}
              onCompile={handleCompile}
              confidence={confidence}
              gaps={gaps}
              hoveredFeatureId={mapStore.hoveredFeatureId}
              onFeatureHover={mapStore.setHoveredFeature}
            />
          </div>

          {/* Navigation footer */}
          <div
            style={{
              borderTop: '1px solid #1e3358',
              padding: '12px 20px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              background: '#0d1526',
            }}
          >
            <Button
              variant="ghost"
              size="sm"
              icon={<ChevronLeft size={14} />}
              onClick={handleBack}
              disabled={store.currentStep === 1}
            >
              Back
            </Button>
            <div style={{ display: 'flex', gap: 8 }}>
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw size={13} />}
                onClick={store.resetPlan}
                title="Reset plan"
              />
              {store.currentStep < 7 && (
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleNext}
                  disabled={store.currentStep === 4 && store.plan.features.length === 0}
                >
                  {store.currentStep === 6 ? 'Preview' : 'Next'}
                  <ChevronRight size={14} />
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Panel toggle */}
        <button
          onClick={() => setPanelOpen(!panelOpen)}
          style={{
            position: 'absolute',
            right: panelOpen ? 380 : 0,
            top: '50%',
            transform: 'translateY(-50%)',
            background: '#111e36',
            border: '1px solid #1e3358',
            borderRight: 'none',
            borderRadius: '4px 0 0 4px',
            padding: '8px 4px',
            color: '#475569',
            cursor: 'pointer',
            zIndex: 10,
            transition: 'right 0.2s ease',
          }}
        >
          {panelOpen ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>
    </div>
  )
}

// Step content router
const StepContent: React.FC<{
  step: PlannerStep
  store: MissionState
  onAnalyse: () => void
  onCompile: () => void
  confidence: number
  gaps: { startKm: number; endKm: number; severity: 'warning' | 'critical' }[]
  hoveredFeatureId: string | null
  onFeatureHover: (id: string | null) => void
}> = ({ step, store, onAnalyse, onCompile, confidence, gaps, hoveredFeatureId, onFeatureHover }) => {
  switch (step) {
    case 1:
      return <Step1 store={store} />
    case 2:
      return <Step2 />
    case 3:
      return <Step3 store={store} />
    case 4:
      return <Step4 store={store} onAnalyse={onAnalyse} hoveredFeatureId={hoveredFeatureId} onFeatureHover={onFeatureHover} />
    case 5:
      return <Step5 store={store} confidence={confidence} gaps={gaps} hoveredFeatureId={hoveredFeatureId} onFeatureHover={onFeatureHover} />
    case 6:
      return <Step6 store={store} onCompile={onCompile} />
    case 7:
      return <Step7 store={store} confidence={confidence} />
    default:
      return null
  }
}

// Step 1 - Define Mission
const Step1: React.FC<{ store: MissionState }> = ({ store }) => {
  const { plan, updatePlan } = store
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader step={1} title="Define Mission" subtitle="Set waypoints and corridor parameters" />
      <Input label="Mission Name" value={plan.name} onChange={(e) => updatePlan({ name: e.target.value })} placeholder="e.g. Thames Valley Survey Alpha" />

      <div style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, padding: 12 }}>
        <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', marginBottom: 10 }}>Waypoints</div>
        <div className="flex flex-col gap-2">
          <CoordField
            label="Start (A)"
            color="#10B981"
            coord={plan.start}
            onClear={() => updatePlan({ start: null })}
            placeholder="Click map to set"
          />
          <CoordField
            label="End (B)"
            color="#00D4FF"
            coord={plan.end}
            onClear={() => updatePlan({ end: null })}
            placeholder="Click map to set"
          />
        </div>
      </div>

      <Slider
        label="Corridor Width"
        value={plan.corridorWidth}
        min={50}
        max={1000}
        step={50}
        unit="m"
        onChange={(v) => updatePlan({ corridorWidth: v })}
      />

      {plan.start && plan.end && (
        <div style={{ fontSize: 12, color: '#10B981', display: 'flex', alignItems: 'center', gap: 6 }}>
          <span>✓</span> Route defined — proceed to reference map
        </div>
      )}
    </div>
  )
}

const CoordField: React.FC<{
  label: string
  color: string
  coord: Coordinate | null
  onClear: () => void
  placeholder: string
}> = ({ label, color, coord, onClear, placeholder }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
    <div style={{ width: 20, height: 20, borderRadius: '50%', background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9, fontWeight: 800, color: '#080d1a', flexShrink: 0 }}>
      {label.charAt(0)}
    </div>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 10, color: '#475569', marginBottom: 1 }}>{label}</div>
      <div className="font-mono" style={{ fontSize: 12, color: coord ? '#cbd5e1' : '#334155' }}>
        {coord ? `${coord.lat.toFixed(5)}, ${coord.lng.toFixed(5)}` : placeholder}
      </div>
    </div>
    {coord && (
      <button onClick={onClear} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: 16, padding: 2 }}>×</button>
    )}
  </div>
)

// Step 2 - Reference Map
const Step2: React.FC = () => (
  <div className="flex flex-col gap-4">
    <SectionHeader step={2} title="Reference Map" subtitle="Vector data loaded for corridor" />
    <div style={{ background: '#111e36', border: '1px solid rgba(0,212,255,0.2)', borderRadius: 6, padding: 14 }}>
      <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.06em', marginBottom: 8 }}>Reference Package</div>
      {[
        { label: 'Package Size', value: '2.3 MB', note: 'No cloud link required in flight' },
        { label: 'Vector Layers', value: '4 layers' },
        { label: 'Road Network', value: '847 segments' },
        { label: 'Building Footprints', value: '2,341 objects' },
        { label: 'Hydrology', value: '34 features' },
        { label: 'Terrain Contours', value: '5m interval' },
      ].map((row) => (
        <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #0d1526' }}>
          <span style={{ fontSize: 12, color: '#64748b' }}>{row.label}</span>
          <div style={{ textAlign: 'right' }}>
            <span className="font-mono" style={{ fontSize: 12, color: '#00D4FF' }}>{row.value}</span>
            {row.note && <div style={{ fontSize: 10, color: '#334155' }}>{row.note}</div>}
          </div>
        </div>
      ))}
    </div>
    <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.6 }}>
      Vector data covers the full corridor plus a 2 km buffer. Data currency: <span style={{ color: '#10B981', fontWeight: 600 }}>April 2026</span>.
    </div>
  </div>
)

// Step 3 - Flight Profile
const Step3: React.FC<{ store: MissionState }> = ({ store }) => {
  const { plan, updatePlan } = store
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader step={3} title="Flight Profile" subtitle="Parameters determine feature matchability" />
      <Slider label="Altitude" value={plan.altitude} min={30} max={400} step={10} unit="m" onChange={(v) => updatePlan({ altitude: v })} />
      <Slider label="Speed" value={plan.speed} min={5} max={40} step={1} unit=" m/s" onChange={(v) => updatePlan({ speed: v })} />
      <Select label="Camera Angle" value={plan.cameraAngle} onChange={(e) => updatePlan({ cameraAngle: e.target.value as 'nadir' | 'oblique' })}>
        <option value="nadir">Nadir (directly down)</option>
        <option value="oblique">Oblique (angled)</option>
      </Select>
      <Select label="Season" value={plan.season} onChange={(e) => updatePlan({ season: e.target.value })}>
        <option value="spring">Spring</option>
        <option value="summer">Summer</option>
        <option value="autumn">Autumn</option>
        <option value="winter">Winter</option>
      </Select>
      <Select label="Lighting Condition" value={plan.lighting} onChange={(e) => updatePlan({ lighting: e.target.value })}>
        <option value="daylight">Daylight</option>
        <option value="dawn_dusk">Dawn / Dusk</option>
        <option value="night">Night (thermal)</option>
        <option value="overcast">Overcast</option>
      </Select>
      <Select label="Weather" value={plan.weather} onChange={(e) => updatePlan({ weather: e.target.value })}>
        <option value="clear">Clear</option>
        <option value="light_cloud">Light cloud</option>
        <option value="overcast">Overcast</option>
        <option value="light_rain">Light rain</option>
        <option value="haze">Haze / smoke</option>
      </Select>
      <div style={{ background: 'rgba(0,212,255,0.06)', border: '1px solid rgba(0,212,255,0.15)', borderRadius: 5, padding: '10px 12px', fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>
        These parameters determine which features the system can reliably match. Higher altitude reduces resolution; oblique angle changes perspective geometry.
      </div>
    </div>
  )
}

// Step 4 - Feature Analysis
const Step4: React.FC<{
  store: MissionState
  onAnalyse: () => void
  hoveredFeatureId: string | null
  onFeatureHover: (id: string | null) => void
}> = ({ store, onAnalyse, hoveredFeatureId, onFeatureHover }) => {
  const { isAnalysing, analysisProgress, plan } = store

  if (isAnalysing) {
    return (
      <div className="flex flex-col gap-6 items-center" style={{ paddingTop: 40 }}>
        <div
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            border: '3px solid #1e3358',
            borderTop: '3px solid #00D4FF',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 14, fontWeight: 600, color: '#cbd5e1', marginBottom: 4 }}>Analysing corridor…</div>
          <div style={{ fontSize: 12, color: '#475569', marginBottom: 16 }}>Scoring potential navigation references</div>
          <div style={{ width: 200, height: 4, background: '#1e3358', borderRadius: 2, margin: '0 auto' }}>
            <div style={{ width: `${analysisProgress}%`, height: '100%', background: '#00D4FF', borderRadius: 2, transition: 'width 0.3s ease', boxShadow: '0 0 8px rgba(0,212,255,0.6)' }} />
          </div>
          <div className="font-mono" style={{ fontSize: 12, color: '#00D4FF', marginTop: 8 }}>{analysisProgress}%</div>
        </div>
        <div style={{ fontSize: 11, color: '#334155', textAlign: 'center', lineHeight: 1.8 }}>
          Checking road junctions…<br />
          Scoring building clusters…<br />
          Evaluating terrain features…
        </div>
      </div>
    )
  }

  if (plan.features.length > 0) {
    return (
      <div className="flex flex-col gap-3">
        <SectionHeader step={4} title="Feature Analysis" subtitle={`${plan.features.length} references found — hover to highlight`} />
        <div style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 320px)' }}>
          {plan.features.map((f, i) => (
            <FeatureSuggestionItem
              key={f.id}
              feature={f}
              index={i}
              isHighlighted={hoveredFeatureId === f.id}
              onHover={onFeatureHover}
              showActions={false}
            />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <SectionHeader step={4} title="Feature Analysis" subtitle="AI-powered reference selection" />
      <div style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, padding: 16, textAlign: 'center' }}>
        <Cpu size={32} color="#00D4FF" style={{ marginBottom: 12, opacity: 0.7 }} />
        <div style={{ fontSize: 13, fontWeight: 600, color: '#cbd5e1', marginBottom: 6 }}>Automatic Feature Suggestion</div>
        <div style={{ fontSize: 12, color: '#475569', lineHeight: 1.6, marginBottom: 16 }}>
          The system will analyse your corridor and score potential navigation references by type, distinctiveness, and seasonal stability.
        </div>
        <Button
          variant="primary"
          size="md"
          icon={<Cpu size={15} />}
          onClick={onAnalyse}
          className="w-full justify-center"
          style={{ boxShadow: '0 0 20px rgba(0,212,255,0.3)' }}
        >
          Analyse route
        </Button>
      </div>
    </div>
  )
}

// Step 5 - Curation
const Step5: React.FC<{
  store: MissionState
  confidence: number
  gaps: { startKm: number; endKm: number; severity: 'warning' | 'critical' }[]
  hoveredFeatureId: string | null
  onFeatureHover: (id: string | null) => void
}> = ({ store, confidence, gaps, hoveredFeatureId, onFeatureHover }) => {
  const { plan, acceptFeature, rejectFeature } = store
  const accepted = plan.features.filter((f) => f.accepted !== false)

  return (
    <div className="flex flex-col gap-3">
      <SectionHeader step={5} title="Curation" subtitle="Accept or reject suggested references" />

      <div style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, padding: 12 }}>
        <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.06em', marginBottom: 6 }}>
          Route Confidence
        </div>
        <ConfidenceBar score={confidence} size="lg" />
        <div style={{ fontSize: 11, color: '#475569', marginTop: 6 }}>
          {accepted.length}/{plan.features.length} references active
        </div>
      </div>

      <CoverageGapAlert gaps={gaps} />

      <div style={{ overflowY: 'auto', maxHeight: 'calc(100vh - 380px)' }}>
        {plan.features.map((f, i) => (
          <FeatureSuggestionItem
            key={f.id}
            feature={f}
            index={i}
            isHighlighted={hoveredFeatureId === f.id}
            onHover={onFeatureHover}
            onAccept={acceptFeature}
            onReject={rejectFeature}
            showActions
          />
        ))}
      </div>
    </div>
  )
}

// Step 6 - Compile
const Step6: React.FC<{
  store: MissionState
  onCompile: () => void
}> = ({ store, onCompile }) => {
  const { plan, updatePlan, compiledPackage } = store
  const [compiling, setCompiling] = useState(false)

  const doCompile = async () => {
    setCompiling(true)
    await onCompile()
    setCompiling(false)
  }

  return (
    <div className="flex flex-col gap-4">
      <SectionHeader step={6} title="Compile" subtitle="Configure recovery and generate package" />

      <div>
        <div style={{ fontSize: 11, color: '#64748b', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.06em', marginBottom: 8 }}>
          Recovery Behavior
        </div>
        {(['loiter', 'return', 'dead-reckoning'] as const).map((opt) => (
          <label key={opt} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '8px 12px', background: plan.recoveryBehavior === opt ? 'rgba(0,212,255,0.07)' : 'transparent', borderRadius: 5, cursor: 'pointer', marginBottom: 4 }}>
            <input
              type="radio"
              name="recovery"
              value={opt}
              checked={plan.recoveryBehavior === opt}
              onChange={() => updatePlan({ recoveryBehavior: opt })}
              style={{ accentColor: '#00D4FF', marginTop: 2 }}
            />
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: '#cbd5e1', textTransform: 'capitalize' }}>
                {opt === 'dead-reckoning' ? 'Dead Reckoning' : opt.charAt(0).toUpperCase() + opt.slice(1)}
              </div>
              <div style={{ fontSize: 11, color: '#475569' }}>
                {opt === 'loiter' && 'Hold position and await further instruction'}
                {opt === 'return' && 'Autonomously return to launch point'}
                {opt === 'dead-reckoning' && 'Continue on last known heading using IMU only'}
              </div>
            </div>
          </label>
        ))}
      </div>

      {compiledPackage ? (
        <PackageStats pkg={compiledPackage} onDownload={() => alert('Download mocked — package ready for transfer.')} />
      ) : (
        <Button
          variant="primary"
          size="md"
          icon={<Package size={15} />}
          onClick={doCompile}
          loading={compiling}
          className="w-full justify-center"
        >
          Compile mission package
        </Button>
      )}
    </div>
  )
}

// Step 7 - Preview
const Step7: React.FC<{
  store: MissionState
  confidence: number
}> = ({ store, confidence }) => {
  const { plan } = store
  return (
    <div className="flex flex-col gap-4">
      <SectionHeader step={7} title="Preview" subtitle="Simulated corridor view from drone altitude" />
      <div style={{ background: '#111e36', border: '1px solid #1e3358', borderRadius: 6, padding: 12 }}>
        {[
          { label: 'Mission', value: plan.name || 'Unnamed Mission' },
          { label: 'Altitude', value: `${plan.altitude} m AGL`, mono: true },
          { label: 'Speed', value: `${plan.speed} m/s`, mono: true },
          { label: 'Camera', value: plan.cameraAngle },
          { label: 'References', value: `${plan.features.filter((f) => f.accepted !== false).length}`, mono: true },
          { label: 'Route Confidence', value: `${confidence}`, mono: true, color: confidence >= 71 ? '#10B981' : confidence >= 41 ? '#F59E0B' : '#EF4444' },
        ].map((row) => (
          <div key={row.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #0d1526', fontSize: 12 }}>
            <span style={{ color: '#64748b' }}>{row.label}</span>
            <span className={row.mono ? 'font-mono' : ''} style={{ color: row.color ?? '#cbd5e1', fontWeight: 500 }}>{row.value}</span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 12, color: '#475569', textAlign: 'center' }}>
        Mission ready. Return to compile step to download package.
      </div>
    </div>
  )
}

// Drone preview canvas
const DronePreview: React.FC<{
  plan: { altitude: number; start: Coordinate | null; end: Coordinate | null; corridorWidth: number }
  confidence: number
}> = ({ plan, confidence }) => {
  const features = [
    { x: 0.15, type: 'road', matched: true },
    { x: 0.32, type: 'building', matched: true },
    { x: 0.48, type: 'water', matched: false },
    { x: 0.65, type: 'terrain', matched: true },
    { x: 0.82, type: 'power', matched: true },
  ]

  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: '#080d1a',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
      }}
    >
      <div style={{ fontSize: 11, color: '#334155', position: 'absolute', top: 16, left: 20, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
        Simulated drone perspective · {plan.altitude}m AGL
      </div>

      <svg width="600" height="320" viewBox="0 0 600 320">
        {/* Horizon line */}
        <line x1="0" y1="160" x2="600" y2="160" stroke="#1e3358" strokeWidth="1" />

        {/* Sky */}
        <rect x="0" y="0" width="600" height="160" fill="#080d1a" />

        {/* Ground grid perspective */}
        {[-3, -2, -1, 0, 1, 2, 3, 4, 5, 6].map((i) => (
          <line
            key={`h${i}`}
            x1="0"
            y1={160 + i * 25}
            x2="600"
            y2={160 + i * 25}
            stroke="#1e3358"
            strokeWidth="0.5"
            opacity={0.5 - i * 0.05}
          />
        ))}
        {[-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => (
          <line
            key={`v${i}`}
            x1={300 + i * 30}
            y1="160"
            x2={300 + i * 100}
            y2="320"
            stroke="#1e3358"
            strokeWidth="0.5"
            opacity="0.5"
          />
        ))}

        {/* Corridor overlay on ground */}
        <path
          d="M 180 160 L 420 160 L 540 320 L 60 320 Z"
          fill="rgba(0,212,255,0.04)"
          stroke="rgba(0,212,255,0.2)"
          strokeWidth="1"
          strokeDasharray="6 3"
        />

        {/* Center line */}
        <line x1="300" y1="160" x2="300" y2="320" stroke="#00D4FF" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />

        {/* Feature markers on ground */}
        {features.map((f, i) => {
          const gx = 180 + f.x * 240
          const gy = 175 + f.x * 140
          const color = f.matched ? '#10B981' : '#EF4444'
          return (
            <g key={i}>
              <circle cx={gx} cy={gy} r="6" fill={color} opacity="0.8" />
              <line x1={gx} y1={gy - 6} x2={gx} y2={gy - 20} stroke={color} strokeWidth="1" opacity="0.5" />
              <text x={gx} y={gy - 24} textAnchor="middle" fill={color} fontSize="9" fontFamily="monospace" opacity="0.8">
                {f.type.toUpperCase().slice(0, 4)}
              </text>
            </g>
          )
        })}

        {/* HUD overlay */}
        {/* Crosshair */}
        <line x1="285" y1="155" x2="315" y2="155" stroke="#00D4FF" strokeWidth="1" opacity="0.4" />
        <line x1="300" y1="148" x2="300" y2="172" stroke="#00D4FF" strokeWidth="1" opacity="0.4" />
        <circle cx="300" cy="160" r="20" fill="none" stroke="#00D4FF" strokeWidth="0.5" opacity="0.3" />

        {/* HUD text */}
        <text x="20" y="24" fill="#00D4FF" fontSize="10" fontFamily="monospace">ALT {plan.altitude}m</text>
        <text x="20" y="38" fill="#94a3b8" fontSize="10" fontFamily="monospace">HDG 087°</text>
        <text x="20" y="52" fill="#94a3b8" fontSize="10" fontFamily="monospace">SPD 18m/s</text>
        <text x="480" y="24" fill={confidence >= 71 ? '#10B981' : confidence >= 41 ? '#F59E0B' : '#EF4444'} fontSize="10" fontFamily="monospace" textAnchor="end">
          CONF {confidence}%
        </text>
        <text x="480" y="38" fill="#94a3b8" fontSize="10" fontFamily="monospace" textAnchor="end">NAV: VECTOR</text>
        <text x="480" y="52" fill="#10B981" fontSize="10" fontFamily="monospace" textAnchor="end">GNSS: DENIED</text>
      </svg>

      <div style={{ fontSize: 11, color: '#334155', marginTop: 16, textAlign: 'center' }}>
        Simulated corridor view · Vector navigation active · GNSS simulation: denied
      </div>
    </div>
  )
}

const SectionHeader: React.FC<{ step: number; title: string; subtitle: string }> = ({ step, title, subtitle }) => (
  <div style={{ marginBottom: 4 }}>
    <div style={{ fontSize: 10, color: '#475569', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 2 }}>
      Step {step} of 7
    </div>
    <div style={{ fontSize: 15, fontWeight: 700, color: '#cbd5e1', marginBottom: 2 }}>{title}</div>
    <div style={{ fontSize: 12, color: '#475569' }}>{subtitle}</div>
    <div style={{ height: 1, background: '#1e3358', marginTop: 12 }} />
  </div>
)
