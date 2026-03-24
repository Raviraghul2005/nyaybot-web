import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BookOpen } from 'lucide-react'

export const LEGALESE_DICTIONARY = {
  "Force Majeure": "An unforeseeable event (like a natural disaster or pandemic) that prevents fulfilling the contract.",
  "Arbitration": "A private method of resolving a dispute outside court, where a neutral third party decides.",
  "Latent Defect": "A hidden flaw or defect in a product not discoverable by normal inspection.",
  "Latent Defects": "Hidden flaws or defects in a product not discoverable by normal inspection.",
  "Jurisdiction": "The official power of a specific court or legal body to make legal decisions and judgments.",
  "Damages": "Money claimed as compensation for loss or injury.",
  "Indemnity": "A promise to compensate the other party for any future harm, liability, or loss.",
  "Liquidated Damages": "A pre-agreed amount of money to be paid if a specific term of the contract is broken.",
  "Statute of Limitations": "The maximum time period after an event within which legal proceedings may be initiated.",
  "MSME Samadhaan": "A government portal in India for Micro and Small Enterprises to file cases for delayed payments.",
  "NCDRC": "National Consumer Disputes Redressal Commission, the top court for consumer grievances in India.",
  "Mediation": "A voluntary process where a neutral person helps reach a settlement, without forcing a decision.",
  "ZOPA": "Zone Of Possible Agreement — the overlap between the highest price one will pay and the lowest the other will accept.",
  "BATNA": "Best Alternative to a Negotiated Agreement — your fallback plan (like going to court) if talks fail.",
  "Non-repudiation": "Proof of the origin of data and its integrity, making it impossible for a party to deny sending it.",
  "Escrow": "Funds held by a trusted third party until specifically agreed conditions are met.",
  "Liability": "The state of being legally responsible for something."
}

function TooltipWord({ text, explanation }) {
  const [show, setShow] = useState(false)
  return (
    <span 
      style={{ 
        position: 'relative', 
        display: 'inline-block', 
        borderBottom: '1px dashed var(--gold)', 
        cursor: 'help', 
        color: 'var(--gold)',
        fontWeight: 500
      }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {text}
      <AnimatePresence>
        {show && (
          <motion.span 
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 2 }}
            transition={{ duration: 0.15 }}
            style={{
              position: 'absolute', bottom: '100%', left: '50%', transform: 'translateX(-50%)',
              marginBottom: 8, padding: '10px 14px', background: 'var(--bg-card)', 
              border: '1px solid var(--border)', borderRadius: 6, fontSize: 12, 
              fontFamily: 'var(--font-body)', color: 'var(--text-primary)',
              width: 'max-content', maxWidth: 240, zIndex: 100, 
              boxShadow: '0 8px 24px rgba(0,0,0,0.6)', textAlign: 'left', lineHeight: 1.5, pointerEvents: 'none'
            }}>
            <strong style={{ 
              display: 'flex', alignItems: 'center', gap: 6, color: 'var(--gold)', 
              marginBottom: 6, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', 
              fontSize: 10, letterSpacing: '0.05em' 
            }}>
              <BookOpen size={12} /> Legal Definition
            </strong>
            {explanation}
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}

export function parseLegalese(text, enabled) {
  if (!enabled || typeof text !== 'string') return text;
  
  // Sort by length descending so longer terms match first
  const terms = Object.keys(LEGALESE_DICTIONARY).sort((a, b) => b.length - a.length);
  
  // Match terms case-insensitively, safely escaping regex characters if any
  const regex = new RegExp(`\\b(${terms.map(t => t.replace(/[-\\/\\\\^$*+?.()|[\\]{}]/g, '\\\\$&')).join('|')})\\b`, 'gi');
  
  const parts = text.split(regex);
  
  return parts.map((part, i) => {
    if (!part) return null;
    const lowerPart = part.toLowerCase();
    const matchedTerm = terms.find(t => t.toLowerCase() === lowerPart);
    
    if (matchedTerm) {
      return <TooltipWord key={i} text={part} explanation={LEGALESE_DICTIONARY[matchedTerm]} />;
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

// A simple neat toggle to place at the top of components
export function LegaleseToggle({ enabled, setEnabled }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--bg-panel)', padding: '6px 14px', borderRadius: 20, border: '1px solid var(--border)', width: 'max-content' }}>
      <BookOpen size={14} color={enabled ? 'var(--gold)' : 'var(--text-muted)'} />
      <span style={{ fontSize: 12, fontFamily: 'var(--font-mono)', color: enabled ? 'var(--text-primary)' : 'var(--text-muted)', textTransform: 'uppercase' }}>
        Explain Legalese
      </span>
      <div 
        onClick={() => setEnabled(!enabled)}
        style={{
          width: 32, height: 18, borderRadius: 18, background: enabled ? 'var(--gold)' : 'var(--border)',
          position: 'relative', cursor: 'pointer', transition: '0.2s'
        }}>
        <motion.div 
          animate={{ x: enabled ? 14 : 2 }} 
          style={{ width: 14, height: 14, borderRadius: '50%', background: '#fff', position: 'absolute', top: 2 }}
        />
      </div>
    </div>
  )
}
