import { Check } from 'lucide-react'

export default function StepNav({ steps, current, goTo }) {
  return (
    <div style={{
      borderBottom: '1px solid var(--border)',
      padding: '12px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      overflowX: 'auto',
      background: 'rgba(14,14,19,0.5)',
    }}>
      {steps.map((step, idx) => {
        const status = current === step.id ? 'active' : current > step.id ? 'done' : 'inactive'
        return (
          <div key={step.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {idx > 0 && (
              <div style={{
                width: 24, height: 1,
                background: current > idx ? 'var(--teal-border)' : 'var(--border)',
                flexShrink: 0,
                transition: 'background 0.4s ease',
              }} />
            )}
            <button
              className={`step-pill ${status}`}
              onClick={() => current >= step.id && goTo(step.id)}
              style={{ cursor: current >= step.id ? 'pointer' : 'default' }}
              id={`step-btn-${step.id}`}
            >
              {status === 'done' ? (
                <Check size={10} />
              ) : (
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10 }}>0{step.id}</span>
              )}
              {step.label}
            </button>
          </div>
        )
      })}
    </div>
  )
}
