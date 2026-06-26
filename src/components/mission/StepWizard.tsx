import React from 'react'
import { Check } from 'lucide-react'
import type { PlannerStep } from '../../types'

interface Step {
  number: PlannerStep
  label: string
  shortLabel: string
}

const STEPS: Step[] = [
  { number: 1, label: 'Define Mission', shortLabel: 'Mission' },
  { number: 2, label: 'Reference Map', shortLabel: 'Ref Map' },
  { number: 3, label: 'Flight Profile', shortLabel: 'Profile' },
  { number: 4, label: 'Feature Analysis', shortLabel: 'Analysis' },
  { number: 5, label: 'Curation', shortLabel: 'Curate' },
  { number: 6, label: 'Compile', shortLabel: 'Compile' },
  { number: 7, label: 'Preview', shortLabel: 'Preview' },
]

interface Props {
  currentStep: PlannerStep
  onStepClick?: (step: PlannerStep) => void
}

export const StepWizard: React.FC<Props> = ({ currentStep, onStepClick }) => {
  return (
    <div
      style={{
        background: '#0d1526',
        borderBottom: '1px solid #1e3358',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        gap: 0,
        overflowX: 'auto',
      }}
    >
      {STEPS.map((step, i) => {
        const done = step.number < currentStep
        const active = step.number === currentStep
        const future = step.number > currentStep

        return (
          <React.Fragment key={step.number}>
            <button
              onClick={() => onStepClick && done && onStepClick(step.number)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 16px',
                background: 'none',
                border: 'none',
                borderBottom: active ? '2px solid #00D4FF' : '2px solid transparent',
                cursor: done ? 'pointer' : 'default',
                marginBottom: -1,
                whiteSpace: 'nowrap',
                transition: 'all 0.15s',
              }}
            >
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 11,
                  fontWeight: 700,
                  flexShrink: 0,
                  background: done
                    ? '#10B981'
                    : active
                    ? '#00D4FF'
                    : '#1e3358',
                  color: done || active ? '#080d1a' : '#475569',
                  transition: 'all 0.15s',
                }}
              >
                {done ? <Check size={12} strokeWidth={3} /> : step.number}
              </div>
              <span
                style={{
                  fontSize: 12,
                  fontWeight: active ? 600 : 400,
                  color: active ? '#00D4FF' : done ? '#10B981' : future ? '#475569' : '#94a3b8',
                  transition: 'color 0.15s',
                }}
              >
                {step.shortLabel}
              </span>
            </button>
            {i < STEPS.length - 1 && (
              <div
                style={{
                  width: 20,
                  height: 1,
                  background: done ? '#10B981' : '#1e3358',
                  flexShrink: 0,
                  transition: 'background 0.3s',
                }}
              />
            )}
          </React.Fragment>
        )
      })}
    </div>
  )
}
