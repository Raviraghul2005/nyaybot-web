import { motion } from 'framer-motion'
import { ArrowRight, Bot, Scale, ShieldCheck } from 'lucide-react'

export default function Landing({ onStart }) {
  return (
    <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, position: 'relative' }}>
      
      {/* Background glowing orbs */}
      <div style={{ position: 'absolute', top: '10%', left: '25%', width: 400, height: 400, background: 'var(--gold)', opacity: 0.05, filter: 'blur(100px)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '25%', width: 500, height: 500, background: 'var(--teal)', opacity: 0.04, filter: 'blur(120px)', borderRadius: '50%', pointerEvents: 'none', zIndex: 0 }} />

      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: 'easeOut' }} style={{ zIndex: 1, maxWidth: 800 }}>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 48, height: 48, borderRadius: 12, background: 'var(--gold-dim)', border: '1px solid var(--gold-border)' }}>
            <Scale size={24} color="var(--gold)" />
          </div>
          <span className="font-mono text-gold" style={{ letterSpacing: '0.2em', textTransform: 'uppercase', fontSize: 13, fontWeight: 700 }}>NyayBot Engine v2</span>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
          style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(48px, 6vw, 76px)', lineHeight: 1.05, letterSpacing: '-0.02em', marginBottom: 28, textShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
          Resolve Disputes.<br />
          <span style={{ color: 'var(--teal)' }}>Not in Court.</span> <span style={{ color: 'var(--text-primary)' }}>In Minutes.</span>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }}
          style={{ fontSize: 18, color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 600, margin: '0 auto 48px' }}>
          NyayBot is an autonomous, 5-agent AI mediation platform. We ingest your dispute facts, search thousands of Indian precedents, identify the Zone of Possible Agreement (ZOPA), and negotiate a legally-binding settlement—in real time.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}
          style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-gold" onClick={onStart} style={{ padding: '20px 32px', fontSize: 16, boxShadow: '0 0 30px rgba(245,174,28,0.2)' }}>
            Initialize Case Intake <ArrowRight size={18} />
          </button>
        </motion.div>

      </motion.div>

      {/* Feature Pills */}
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 0.6 }}
        style={{ display: 'flex', gap: 12, marginTop: 80, flexWrap: 'wrap', justifyContent: 'center', zIndex: 1 }}>
        <div className="badge" style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
          <Bot size={14} color="var(--teal)" /> 5-Agent Architecture
        </div>
        <div className="badge" style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
          <Scale size={14} color="var(--gold)" /> RAG Judgment Embeddings
        </div>
        <div className="badge" style={{ padding: '8px 16px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: 'var(--text-secondary)' }}>
          <ShieldCheck size={14} color="#aaa" /> 7-Language Document Drafting
        </div>
      </motion.div>

    </div>
  )
}
