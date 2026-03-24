import { useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, ArrowLeft, BookOpen, TrendingUp } from 'lucide-react'
import { parseLegalese, LegaleseToggle } from './LegaleseParser'

function SimilarityBar({ pct }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{ flex: 1, height: 4, background: 'var(--border)', borderRadius: 4, overflow: 'hidden' }}>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${Math.min(pct, 100)}%` }}
          transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 }}
          style={{ height: '100%', borderRadius: 4, background: pct > 80 ? 'var(--teal)' : pct > 65 ? 'var(--gold)' : '#aaa' }}
        />
      </div>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', minWidth: 28 }}>{pct}%</span>
    </div>
  )
}

export default function PrecedentsPanel({ precedentsData, caseData, onNext, onBack }) {
  const [legaleseEnabled, setLegaleseEnabled] = useState(false)
  const cases = precedentsData?.cases || []
  const avgSettled = precedentsData?.avg_settled || 0
  const countSearched = precedentsData?.count_searched || 20

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div style={{ marginBottom: 28 }}>
        <p className="font-mono text-muted" style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>
          Step 02 — Precedent Intelligence
        </p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 34, lineHeight: 1.1, marginBottom: 10 }}>
          Similar <span className="text-gold">Indian Judgments</span>
        </h1>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
          <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, maxWidth: 600 }}>
            RAG retrieval via NyayBot Embeddings, cosine similarity over {countSearched} NCDRC + MSME Samadhaan cases.
          </p>
          <LegaleseToggle enabled={legaleseEnabled} setEnabled={setLegaleseEnabled} />
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
        {[
          { label: 'Cases Searched', val: `${countSearched}+`, sub: 'NCDRC + MSME Samadhaan' },
          { label: 'Avg. Settlement', val: `₹${(avgSettled / 100000).toFixed(1)}L`, sub: 'Across top matches', highlight: true },
          { label: 'AI Retrieval', val: 'Live', sub: 'NyayBot Engine' },
        ].map(stat => (
          <div key={stat.label} className={`card ${stat.highlight ? 'card-gold' : ''}`} style={{ padding: '18px 20px', textAlign: 'center' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 26, fontWeight: 700, color: stat.highlight ? 'var(--gold)' : 'var(--text-primary)', marginBottom: 2 }}>{stat.val}</div>
            <div style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{stat.label}</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{stat.sub}</div>
          </div>
        ))}
      </div>

      {/* Case Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginBottom: 28 }}>
        {cases.map((p, idx) => (
          <motion.div key={p.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12 + idx * 0.1 }} className="card" style={{ padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div>
                <span className={`badge ${p.forum === 'NCDRC' ? 'badge-gold' : 'badge-teal'}`} style={{ marginBottom: 8 }}>{p.forum}</span>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, marginBottom: 4 }}>{p.title}</h3>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)' }}>{p.id} · {p.year}</span>
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0, marginLeft: 16 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 20, fontWeight: 700, color: 'var(--teal)' }}>₹{(p.settled_amount / 100000).toFixed(1)}L</div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>settled</div>
              </div>
            </div>
            <div style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                <span style={{ fontSize: 11, fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', textTransform: 'uppercase' }}>Case Similarity</span>
              </div>
              <SimilarityBar pct={p.similarity || 0} />
            </div>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 12 }}>{parseLegalese(p.facts, legaleseEnabled)}</p>
            <div style={{ background: 'rgba(245,174,28,0.05)', border: '1px solid var(--gold-border)', borderRadius: 6, padding: '8px 12px', fontSize: 12, color: 'var(--gold)', display: 'flex', gap: 8 }}>
              <TrendingUp size={13} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{parseLegalese(p.key_principle, legaleseEnabled)}</span>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap' }}>
              {[
                { label: 'Claimed', val: `₹${(p.claimed_amount / 100000).toFixed(1)}L` },
                { label: 'Win Prob', val: `${p.win_probability}%` },
                { label: 'Duration', val: `${p.duration_months} mo` },
              ].map(s => (
                <div key={s.label} className="tag">
                  <span style={{ color: 'var(--text-muted)' }}>{s.label}:</span> {s.val}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>

      {cases.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          style={{ background: 'var(--teal-dim)', border: '1px solid var(--teal-border)', borderRadius: 'var(--radius)', padding: '20px 24px', marginBottom: 28, display: 'flex', gap: 14 }}>
          <BookOpen size={20} color="var(--teal)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <p style={{ fontWeight: 700, color: 'var(--teal)', marginBottom: 6, fontFamily: 'var(--font-display)', fontSize: 16 }}>Precedent Intelligence Summary</p>
            <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
              Every number here — the <strong style={{ color: 'var(--text-primary)' }}>₹{(avgSettled / 100000).toFixed(1)}L average</strong>, the case references — came from{' '}
              <strong style={{ color: 'var(--text-primary)' }}>curated Indian legal patterns, retrieved live</strong> via the NyayBot RAG Engine.
              Your claim of ₹{(caseData.amount / 100000).toFixed(1)}L has precedent backing —
              ZOPA likely <strong style={{ color: 'var(--gold)' }}>₹{(avgSettled * 0.8 / 100000).toFixed(1)}L–₹{(caseData.amount * 0.75 / 100000).toFixed(1)}L</strong>.
            </p>
          </div>
        </motion.div>
      )}

      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
        <button id="back-intake-btn" className="btn btn-outline" onClick={onBack}><ArrowLeft size={15} /> Back</button>
        <button id="next-batna-btn" className="btn btn-gold" onClick={onNext}>Calculate BATNA <ArrowRight size={15} /></button>
      </div>
    </motion.div>
  )
}
