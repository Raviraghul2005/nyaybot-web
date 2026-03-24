import { Scale, Cpu } from 'lucide-react'
import { LegaleseToggle } from './LegaleseParser'

export default function Header({ legaleseEnabled, setLegaleseEnabled }) {
  return (
    <header style={{
      borderBottom: '1px solid var(--border)',
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      background: 'rgba(14,14,19,0.92)',
      backdropFilter: 'blur(12px)',
      position: 'sticky',
      top: 0,
      zIndex: 100,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 8,
          background: 'linear-gradient(135deg, #F5AE1C 0%, #ff7c2a 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Scale size={18} color="#0E0E13" strokeWidth={2.5} />
        </div>
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, letterSpacing: '-0.02em', lineHeight: 1 }}>
            NyayBot
          </div>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: '0.15em', textTransform: 'uppercase', marginTop: 2 }}>
            Dispute Intelligence Engine
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        {setLegaleseEnabled && (
          <LegaleseToggle enabled={legaleseEnabled} setEnabled={setLegaleseEnabled} />
        )}
        <span className="badge badge-teal" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Cpu size={11} />
          NyayBot AI Engine
        </span>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>
          Inno-AI 2026 · VIT
        </span>
      </div>
    </header>
  )
}
