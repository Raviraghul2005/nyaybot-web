import { motion } from 'framer-motion'
import { ArrowRight, Bot, Scale, ShieldCheck } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function Landing({ onStart }) {
  const fullText = "Resolve Disputes.\nNot in Court. In Minutes."
  const [displayText, setDisplayText] = useState("")
  const [isTyping, setIsTyping] = useState(true)

  useEffect(() => {
    let index = 0

    const interval = setInterval(() => {
      setDisplayText(fullText.substring(0, index))
      index++

      if (index > fullText.length) {
        clearInterval(interval)
        setIsTyping(false)
      }
    }, 50) // speed (lower = faster)

    return () => clearInterval(interval)
  }, [])
  return (
    <div style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24, position: 'relative' }}>

      {/* Background elements */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        {/* Glows */}
        <div style={{ position: 'absolute', top: '5%', left: '20%', width: '40vw', height: '40vw', background: 'var(--gold)', opacity: 0.05, filter: 'blur(120px)', borderRadius: '50%' }} />
        <div style={{ position: 'absolute', bottom: '5%', right: '15%', width: '45vw', height: '45vw', background: 'var(--teal)', opacity: 0.04, filter: 'blur(150px)', borderRadius: '50%' }} />

        {/* Circuit SVG Pattern */}
        <svg viewBox="0 0 1440 900" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0.15 }}>
          <defs>
            <linearGradient id="line-grad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--gold)" stopOpacity="0" />
              <stop offset="50%" stopColor="var(--gold)" stopOpacity="0.5" />
              <stop offset="100%" stopColor="var(--gold)" stopOpacity="0" />
            </linearGradient>
          </defs>
          {/* Mock circuit lines */}
          <path d="M 0 150 L 200 150 L 250 200 L 400 200 M 0 600 L 150 600 L 200 550 L 350 550" stroke="url(#line-grad)" strokeWidth="0.5" fill="none" />
          <path d="M 1440 100 L 1200 100 L 1150 150 L 1000 150 M 1440 700 L 1300 700 L 1250 750 L 1100 750" stroke="url(#line-grad)" strokeWidth="0.5" fill="none" />

          <circle cx="200" cy="150" r="1.5" fill="var(--gold)" />
          <circle cx="400" cy="200" r="1.5" fill="var(--gold)" />
          <circle cx="1200" cy="100" r="1.5" fill="var(--gold)" />
          <circle cx="1000" cy="150" r="1.5" fill="var(--gold)" />

          {/* Intersections */}
          <path d="M 500 0 L 500 100 L 550 150" stroke="url(#line-grad)" strokeWidth="0.5" fill="none" opacity="0.3" />
          <path d="M 900 900 L 900 800 L 850 750" stroke="url(#line-grad)" strokeWidth="0.5" fill="none" opacity="0.3" />
        </svg>

        {/* Abstract "scanning" elements */}
        <motion.div animate={{ y: [0, 50, 0] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', right: '10%', top: '20%', width: 1, height: 100, background: 'linear-gradient(transparent, var(--gold-border), transparent)', opacity: 0.3 }} />
        <motion.div animate={{ y: [100, 0, 100] }} transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          style={{ position: 'absolute', left: '15%', top: '10%', width: 1, height: 120, background: 'linear-gradient(transparent, var(--teal-border), transparent)', opacity: 0.2 }} />
      </div>

      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, ease: 'easeOut' }} style={{ zIndex: 1, maxWidth: 800 }}>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
          style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 48, height: 48, borderRadius: 12, background: 'var(--gold-dim)', border: '1px solid var(--gold-border)' }}>
            <Scale size={24} color="var(--gold)" />
          </div>
          <span className="font-mono text-gold" style={{ letterSpacing: '0.2em', textTransform: 'uppercase', fontSize: 13, fontWeight: 700 }}>NyayBot Engine</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(48px, 6vw, 76px)',
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
            marginBottom: 28,
            whiteSpace: 'pre-line'
          }}
        >
          {displayText.split("\n").map((line, i, arr) => {
            const isLastLine = i === arr.length - 1

            // Helper to render styled parts
            const renderLine = (txt) => {
              const parts = txt.split(/(\bNot in Court\.|\bIn Minutes\.)/g)
              return parts.map((part, index) => {
                if (part === "Not in Court.") {
                  return <span key={index} style={{ color: 'var(--teal)' }}>{part}</span>
                }
                if (part === "In Minutes.") {
                  return <span key={index} style={{ color: 'var(--text-primary)' }}>{part}</span>
                }
                return <span key={index}>{part}</span>
              })
            }

            return (
              <div key={i}>
                {renderLine(line)}
                {isLastLine && isTyping && (
                  <span className="animate-blink" style={{ marginLeft: 4 }}>|</span>
                )}
              </div>
            )
          })}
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
