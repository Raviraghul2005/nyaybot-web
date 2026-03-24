import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ArrowRight, ArrowLeft, Bot, User, Loader, Volume2, Square } from 'lucide-react'
import { api } from '../api'
import { parseLegalese } from './LegaleseParser'

const AGENT_LABELS = {
  mediator: { label: 'Mediator', color: 'var(--gold)', bg: 'var(--gold-dim)' },
  advocateA: { label: 'Advocate A (Claimant)', color: 'var(--teal)', bg: 'var(--teal-dim)' },
  advocateB: { label: 'Advocate B (Respondent)', color: '#aaa', bg: 'rgba(255,255,255,0.05)' },
}

function ZopaMap({ party1Pos, party2Pos, zopaLow, zopaHigh, maxAmount }) {
  const MAX = maxAmount || 300000
  const p1Pct = Math.min(100, (party1Pos / MAX) * 100)
  const p2Pct = Math.min(100, (party2Pos / MAX) * 100)
  const zLowPct = Math.min(100, (zopaLow / MAX) * 100)
  const zHighPct = Math.min(100, (zopaHigh / MAX) * 100)

  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
        <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Position Map</span>
        <span className="badge badge-gold">ZOPA</span>
      </div>
      <div style={{ position: 'relative', height: 52, background: 'rgba(255,255,255,0.03)', borderRadius: 'var(--radius)', border: '1px solid var(--border)' }}>
        {/* ZOPA zone */}
        <motion.div animate={{ left: `${zLowPct}%`, width: `${Math.max(0, zHighPct - zLowPct)}%` }}
          transition={{ duration: 0.8, ease: 'easeInOut' }}
          style={{ position: 'absolute', top: 4, bottom: 4, background: 'rgba(245,174,28,0.18)', border: '1px solid var(--gold-border)', borderRadius: 6 }} />
        {/* Party 1 */}
        <motion.div animate={{ left: `${p1Pct}%` }} transition={{ duration: 1, ease: 'easeInOut' }}
          style={{ position: 'absolute', top: '50%', transform: 'translate(-50%,-50%)', width: 36, height: 36, borderRadius: '50%', background: 'var(--teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 0 16px var(--teal)', zIndex: 2 }}>
          <User size={14} color="#0E0E13" strokeWidth={2.5} />
        </motion.div>
        {/* Party 2 */}
        <motion.div animate={{ left: `${p2Pct}%` }} transition={{ duration: 1, ease: 'easeInOut' }}
          style={{ position: 'absolute', top: '50%', transform: 'translate(-50%,-50%)', width: 36, height: 36, borderRadius: '50%', background: '#555', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #888', zIndex: 2 }}>
          <Bot size={14} color="#fff" strokeWidth={2.5} />
        </motion.div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
          <span style={{ color: 'var(--text-muted)' }}>YOU</span>
          <span style={{ color: 'var(--teal)', marginLeft: 6 }}>₹{(party1Pos / 100000).toFixed(1)}L</span>
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--gold)' }}>
          ZOPA: ₹{(zopaLow / 100000).toFixed(1)}L–₹{(zopaHigh / 100000).toFixed(1)}L
        </div>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11 }}>
          <span style={{ color: '#aaa' }}>RESPONDENT</span>
          <span style={{ color: '#ccc', marginLeft: 6 }}>₹{(party2Pos / 100000).toFixed(1)}L</span>
        </div>
      </div>
    </div>
  )
}

function ChatMessage({ agent, text }) {
  const cfg = AGENT_LABELS[agent]
  const [isPlaying, setIsPlaying] = useState(false)

  const toggleSpeech = () => {
    if (isPlaying) {
      window.speechSynthesis.cancel()
      setIsPlaying(false)
    } else {
      window.speechSynthesis.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      if (agent === 'mediator') {
        utterance.pitch = 0.95
        utterance.rate = 0.95
      }
      utterance.onend = () => setIsPlaying(false)
      utterance.onerror = () => setIsPlaying(false)
      window.speechSynthesis.speak(utterance)
      setIsPlaying(true)
    }
  }

  useEffect(() => {
    return () => {
      if (isPlaying) window.speechSynthesis.cancel()
    }
  }, [isPlaying])

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}
      style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span className="dot-live" style={{ width: 7, height: 7, background: cfg.color, boxShadow: `0 0 6px ${cfg.color}` }}></span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: cfg.color, textTransform: 'uppercase', letterSpacing: '0.1em' }}>{cfg.label}</span>
        </div>
        {agent === 'mediator' && (
          <button onClick={toggleSpeech} style={{ background: isPlaying ? 'rgba(255,92,92,0.1)' : 'rgba(245,174,28,0.1)', border: `1px solid ${isPlaying ? 'var(--red)' : 'var(--gold-border)'}`, borderRadius: 12, padding: '4px 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: isPlaying ? 'var(--red)' : 'var(--gold)', transition: 'all 0.2s', outline: 'none' }} title="Listen to Verdict">
            {isPlaying ? <Square size={10} fill="currentColor" /> : <Volume2 size={12} />}
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 9, fontWeight: 'bold', letterSpacing: '0.05em' }}>{isPlaying ? 'STOP' : 'LISTEN'}</span>
          </button>
        )}
      </div>
      <div style={{ background: cfg.bg, border: `1px solid ${cfg.color}33`, borderRadius: 8, padding: '10px 14px', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.65 }}>
        {text}
      </div>
    </motion.div>
  )
}

function TypingIndicator({ color }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '10px 14px', background: 'rgba(255,255,255,0.02)', borderRadius: 8, marginBottom: 12, width: 'fit-content' }}>
      {[0, 1, 2].map(i => (
        <motion.div key={i} animate={{ opacity: [0.2, 1, 0.2], y: [0, -4, 0] }}
          transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.15 }}
          style={{ width: 6, height: 6, borderRadius: '50%', background: color || 'var(--gold)' }} />
      ))}
    </div>
  )
}


export default function NegotiationArena({ caseData, intakeResult, precedentsData, setFinalSettlement, onNext, onBack, legaleseEnabled }) {
  const [roundIndex, setRoundIndex] = useState(0)
  const [messages, setMessages] = useState([])
  const [customStrategy, setCustomStrategy] = useState('')
  const [showStrategyInput, setShowStrategyInput] = useState(false)
  const [loading, setLoading] = useState(false)
  const [converged, setConverged] = useState(false)
  const [roundRan, setRoundRan] = useState(false)  // tracks if at least one round was run
  const [positions, setPositions] = useState({ p1: caseData.amount, p2: 0, zopaLow: 0, zopaHigh: caseData.amount, recommended: 0 })
  const chatRef = useRef()

  const runRound = async () => {
    setLoading(true)
    setMessages([])
    setConverged(false)
    setRoundRan(true)
    
    // Capture state immediately and clear the box
    const strategyUsed = customStrategy;
    setCustomStrategy('');

    try {
      const result = await api.negotiate(
        intakeResult,
        precedentsData?.cases || [],
        roundIndex + 1,
        positions.p1,
        positions.p2,
        strategyUsed
      )
      const d = result

      // Reveal messages one by one
      const msgs = [
        { agent: 'advocateA', text: d.advocate_a.message },
        { agent: 'advocateB', text: d.advocate_b.message },
        { agent: 'mediator', text: d.mediator.message },
      ]
      for (let i = 0; i < msgs.length; i++) {
        await new Promise(r => setTimeout(r, i === 0 ? 0 : 900))
        setMessages(prev => [...prev, msgs[i]])
        if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
      }

      const newPos = {
        p1: d.advocate_a.position,
        p2: d.advocate_b.position,
        zopaLow: d.mediator.zopa_low,
        zopaHigh: d.mediator.zopa_high,
        recommended: d.mediator.recommended_settlement,
      }
      setPositions(newPos)

      // Auto-converge on round 3 regardless of API response
      const isConverged = d.converged || roundIndex >= 2
      if (isConverged) {
        setConverged(true)
        setFinalSettlement(d.mediator.recommended_settlement || Math.round((newPos.zopaLow + newPos.zopaHigh) / 2))
      }
    } catch (e) {
      setMessages([{ agent: 'mediator', text: `⚠ Error from server: ${e.message}` }])
    } finally {
      setLoading(false)
    }
  }

  const isLastRound = roundIndex >= 2

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div style={{ marginBottom: 24 }}>
        <p className="font-mono text-muted" style={{ fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 8 }}>Step 04 — Negotiation Arena</p>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 32, lineHeight: 1.1, marginBottom: 8 }}>
          AI Agents <span className="text-gold">Negotiate</span> Live
        </h1>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>5-agent pipeline · NyayBot Proprietary AI · Principled negotiation · Real ZOPA tracking</p>
      </div>

      {/* Round progress */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {[0, 1, 2].map(i => (
          <div key={i} style={{ flex: 1, height: 4, borderRadius: 4, background: i < roundIndex ? 'var(--teal)' : i === roundIndex ? 'var(--gold)' : 'var(--border)', transition: 'background 0.5s' }} />
        ))}
      </div>
      <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-muted)', marginBottom: 16 }}>
        ROUND {roundIndex + 1} of 3 {converged && '· 🏁 Convergence Detected'}
      </div>

      {/* ZOPA Map */}
      <div className="card" style={{ padding: 20, marginBottom: 20 }}>
        {!roundRan ? (
          <div style={{ textAlign: 'center', padding: '18px 0', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 12 }}>
            Position map will update in real-time as agents negotiate
          </div>
        ) : (
          <ZopaMap party1Pos={positions.p1} party2Pos={positions.p2}
            zopaLow={positions.zopaLow} zopaHigh={positions.zopaHigh} maxAmount={caseData.amount} />
        )}
      </div>

      {/* Chat window */}
      <div ref={chatRef} className="card" style={{ padding: 20, marginBottom: 16, maxHeight: 380, overflowY: 'auto', minHeight: 120 }}>
        {messages.length === 0 && !loading && (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '32px 0', fontSize: 13 }}>
            Press "Run Round {roundIndex + 1}" — AI agents will negotiate in real-time
          </div>
        )}
        <AnimatePresence>
          {messages.map((m, i) => <ChatMessage key={i} agent={m.agent} text={parseLegalese(m.text, legaleseEnabled)} />)}
        </AnimatePresence>
        {loading && <TypingIndicator color="var(--gold)" />}
      </div>
      
      {/* Strategy Override Input */}
      {!loading && !converged && (
        <div style={{ marginBottom: 20, textAlign: 'center' }}>
          {!showStrategyInput ? (
            <button className="btn btn-outline" onClick={() => setShowStrategyInput(true)} style={{ fontSize: 12, borderStyle: 'dashed', margin: '0 auto' }}>
              ⚙️ Inject Custom Strategy
            </button>
          ) : (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
              <input 
                type="text" 
                value={customStrategy}
                onChange={e => setCustomStrategy(e.target.value)}
                placeholder="Type custom legal strategy or counter-offer..."
                style={{ width: '100%', padding: '12px 16px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'rgba(255,255,255,0.03)', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontSize: 13, outline: 'none', transition: 'border-color 0.2s' }}
                onFocus={e => e.target.style.borderColor = 'var(--teal)'}
                onBlur={e => e.target.style.borderColor = 'var(--border)'}
              />
              <div style={{ textAlign: 'right', marginTop: 8 }}>
                <button onClick={() => setShowStrategyInput(false)} style={{ fontSize: 11, color: 'var(--text-muted)', background: 'transparent', border: 'none', cursor: 'pointer' }}>Cancel</button>
              </div>
            </motion.div>
          )}
        </div>
      )}

      {/* Settlement banner */}
      {converged && positions.recommended > 0 && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          style={{ background: 'linear-gradient(135deg,var(--gold-dim),rgba(0,201,167,0.08))', border: '1px solid var(--gold-border)', borderRadius: 'var(--radius)', padding: '20px 24px', marginBottom: 20, textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 6 }}>
            🏁 Recommended Settlement: <span className="text-gold">₹{(positions.recommended / 100000).toFixed(2)}L</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>AI Mediator has found a convergence point. Proceed to draft the agreement.</p>
        </motion.div>
      )}

      <div style={{ display: 'flex', gap: 12, justifyContent: 'space-between' }}>
        <button id="back-batna-btn" className="btn btn-outline" onClick={onBack}><ArrowLeft size={15} /> Back</button>
        <div style={{ display: 'flex', gap: 10 }}>
          {/* Show Run button only when idle (no messages, not loading) */}
          {!loading && messages.length === 0 && !converged && (
            <button id={`run-round-${roundIndex + 1}-btn`} className="btn btn-teal" onClick={runRound}>
              Run Round {roundIndex + 1}
            </button>
          )}
          {/* Show Re-run and Next Round when this round is done and more rounds remain */}
          {!loading && messages.length > 0 && !converged && !isLastRound && (
            <>
              <button id="accept-early-btn" className="btn"
                onClick={() => {
                  setConverged(true);
                  setFinalSettlement(positions.recommended || Math.round((positions.zopaLow + positions.zopaHigh) / 2));
                }} 
                style={{ background: 'var(--teal-dim)', color: 'var(--teal)', borderColor: 'var(--teal-dim)' }}>
                Accept ₹{(positions.recommended / 100000).toFixed(2)}L
              </button>
              <button id="next-round-btn" className="btn btn-gold"
                onClick={() => { setRoundIndex(i => i + 1); setMessages([]); setShowStrategyInput(false); }}>
                Let AI Continue (Next Round) <ArrowRight size={15} />
              </button>
            </>
          )}
          {/* Fallback pattern for last round errors */}
          {!loading && messages.length > 0 && !converged && isLastRound && (
             <button id="accept-early-btn" className="btn"
                onClick={() => {
                  setConverged(true);
                  setFinalSettlement(positions.recommended || Math.round((positions.zopaLow + positions.zopaHigh) / 2));
                }} 
                style={{ background: 'var(--teal-dim)', color: 'var(--teal)', borderColor: 'var(--teal-dim)' }}>
                Accept Final Offer ₹{(positions.recommended / 100000).toFixed(2)}L
              </button>
          )}
          {/* Converged: go to settlement */}
          {converged && (
            <>
              <button id="draft-settlement-btn" className="btn btn-gold" onClick={onNext}>
                Draft Settlement <ArrowRight size={15} />
              </button>
            </>
          )}
        </div>
      </div>
    </motion.div>
  )
}
