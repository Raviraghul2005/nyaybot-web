import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowLeft, CheckCircle2, XCircle, Calculator, Loader } from 'lucide-react'
import { api } from '../api'
import { parseLegalese } from './LegaleseParser'

function AnimatedBar({ value, max, color, delay = 0 }) {
  const pct = Math.min(100, (value / max) * 100)
  return (
    <div style={{ height: 8, background: 'var(--border)', borderRadius: 8, overflow: 'hidden' }}>
      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }}
        transition={{ duration: 1, ease: 'easeOut', delay }}
        style={{ height: '100%', background: color, borderRadius: 8 }} />
    </div>
  )
}

export default function BatnaCalculator({ caseData, intakeResult, precedentsData, setBatnaResult, onNext, onBack, legaleseEnabled }) {
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchBatna = async () => {
      try {
        const result = await api.batna(caseData.amount, precedentsData?.cases || [])
        setData(result)
        setBatnaResult(result)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    fetchBatna()
  }, [])

  if (loading) return (
    <div style={{ textAlign: 'center', padding: '80px 0' }}>
      <Loader size={32} color="var(--gold)" style={{ animation: 'spin 1s linear infinite', marginBottom: 16 }} />
      <p style={{ color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)', fontSize: 13 }}>Calculating BATNA from precedent data…</p>
      <style>{`@keyframes spin { from {transform:rotate(0deg)} to {transform:rotate(360deg)} }`}</style>
    </div>
  )

  if (error || !data) return (
    <div style={{ textAlign: 'center', padding: '60px 0' }}>
      <p style={{ color: 'var(--red)', marginBottom: 20 }}>Failed to calculate BATNA: {error || "Unknown Error"}</p>
      <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
        <button className="btn btn-outline" onClick={onBack}><ArrowLeft size={16} /> Go Back</button>
        <button className="btn btn-gold" onClick={() => window.location.reload()}>Restart Process</button>
      </div>
    </div>
  )

  const { litigate, settle, advantage } = data

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div style={{ marginBottom: 28 }}>
        <p className="font-mono text-muted" style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>{parseLegalese('Step 03 — BATNA Calculator', legaleseEnabled)}</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 34, lineHeight: 1.1, marginBottom: 10 }}>
          The <span className="text-gold">Math</span> of Settling
        </h1>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>Computed live from your retrieved precedents — not a static template.</p>
      </div>

      {/* Columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 24, marginBottom: 24 }}>
        
        {/* Litigate */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 }}
          className="card" style={{ padding: 28, border: '1px solid rgba(255,92,92,0.25)', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: 120, height: 120, background: 'var(--red)', opacity: 0.05, filter: 'blur(30px)', borderRadius: '50%' }}></div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <XCircle size={20} color="var(--red)" />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--red)' }}>Litigation Risk</h3>
            <span className="badge badge-red" style={{ marginLeft: 'auto' }}>{litigate.duration_months} Months</span>
          </div>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                <span>Win Probability</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#fff' }}>{litigate.win_probability}%</span>
              </div>
              <AnimatedBar value={litigate.win_probability} max={100} color="#FF5C5C" delay={0.3} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border)', paddingBottom: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
              <span>Expected Court Award</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#fff' }}>₹{(litigate.expected_award / 100000).toFixed(2)}L</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
              <span>Legal Fees & Costs</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--red)' }}>- ₹{(litigate.legal_cost / 1000).toFixed(0)}K</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <div>
                <span style={{ display: 'block', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 2 }}>Net Expected Value</span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>(Award × Prob) - Fees</span>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: '#fff' }}>
                ₹{(litigate.net_expected_value / 100000).toFixed(2)}L
              </span>
            </div>
          </div>
        </motion.div>

        {/* Settle */}
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
          className="card card-teal" style={{ padding: 28, position: 'relative' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: 140, height: 140, background: 'var(--teal)', opacity: 0.08, filter: 'blur(35px)', borderRadius: '50%' }}></div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 24 }}>
            <CheckCircle2 size={20} color="var(--teal)" />
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--teal)' }}>Early Settlement</h3>
            <span className="badge badge-teal" style={{ marginLeft: 'auto', background: 'var(--teal)', color: '#000' }}>Immediate</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                <span>{parseLegalese('Likely Settlement ZOPA', legaleseEnabled)}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--teal)' }}>
                  ₹{(settle.range_low / 100000).toFixed(1)}L – ₹{(settle.range_high / 100000).toFixed(1)}L
                </span>
              </div>
              <AnimatedBar value={80} max={100} color="var(--teal)" delay={0.4} />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px dashed var(--border)', paddingBottom: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
              <span>Guaranteed Award</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: '#fff' }}>₹{(settle.recommended / 100000).toFixed(2)}L</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--teal-border)', paddingBottom: 16, fontSize: 13, color: 'var(--text-secondary)' }}>
              <span>Legal Fees & Costs</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--teal)' }}>₹0</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
              <div>
                <span style={{ display: 'block', fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--teal)', textTransform: 'uppercase', marginBottom: 2 }}>Recommended Target</span>
                <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>100% Guaranteed</span>
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--teal)' }}>
                ₹{(settle.recommended / 100000).toFixed(2)}L
              </span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Massive Advantage Banner */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, type: 'spring' }}
        style={{
          background: 'linear-gradient(90deg, #0e0e13 0%, rgba(0,201,167,0.15) 50%, #0e0e13 100%)',
          borderTop: '1px solid var(--teal-border)', borderBottom: '1px solid var(--teal-border)',
          padding: '24px 0', marginBottom: 32, textAlign: 'center', position: 'relative'
        }}>
        <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.2em', marginBottom: 8 }}>
          Net Financial Advantage of Settling
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: 48, color: 'var(--teal)', lineHeight: 1, textShadow: '0 0 30px rgba(0,201,167,0.4)' }}>
          +₹{(advantage / 1000).toFixed(0)},000
        </div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 10, maxWidth: 400, margin: '10px auto 0' }}>
          By avoiding {litigate.duration_months} months of litigation risk and ₹{(litigate.legal_cost / 1000).toFixed(0)}K in fees.
        </div>
      </motion.div>

      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
        <button id="back-prec-btn" className="btn btn-outline" onClick={onBack}><ArrowLeft size={15} /> Back</button>
        <button id="next-negotiate-btn" className="btn btn-gold" onClick={onNext}>Enter Negotiation Arena <ArrowRight size={15} /></button>
      </div>
    </motion.div>
  )
}
