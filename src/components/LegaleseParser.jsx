import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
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
  "Liability": "The state of being legally responsible for something.",
  "Breach of Contract": "Failing to perform any term of a contract, written or oral, without a legitimate legal excuse.",
  "Material Breach": "A serious violation of a contract that defeats the purpose of the agreement, allowing the other party to sue for damages.",
  "Limitation of Liability": "A clause that caps the maximum financial loss a party can be sued for if they break the contract.",
  "Severability": "A contract clause stating that if one part is found illegal or unenforceable, the rest of the contract still stands.",
  "Confidentiality": "A legal duty to keep specific information secret and not disclose it to unauthorized third parties.",
  "Non-Disclosure Agreement": "A legally binding contract that establishes a confidential relationship to protect sensitive information.",
  "Intellectual Property": "Creations of the mind, such as inventions, designs, or software, that have commercial value.",
  "Warranties": "Guarantees made by a seller about the condition, quality, or performance of a product or service.",
  "Disclaimer": "A formal statement that attempts to deny legal liability or responsibility.",
  "Injunctive Relief": "A court order requiring a person to do, or formally stop doing, a specific action.",
  "Tort": "A civil wrong (other than a breach of contract) that causes harm or loss, for which the victim can claim damages.",
  "Plaintiff": "The person or company bringing a formal lawsuit into a civil court.",
  "Defendant": "The person or company being sued or accused in a court of law.",
  "Claimant": "A person making a formal legal claim, especially for money or property compensation.",
  "Respondent": "The party against whom a legal petition or claim is originally filed.",
  "Deficiency in Service": "When a service provider falls short of the standard or quality formally promised to a consumer.",
  "Unfair Trade Practice": "Deceptive, fraudulent, or unethical business methods used to obtain business or make sales.",
  "Settlement": "An official agreement intended to resolve a legal dispute, usually involving a payment.",
  "Arbitral Award": "The official, legally binding decision made by an arbitrator or arbitration tribunal.",
  "Good faith": "Honesty, fairness, and sincere intent in dealing with others, without any intent to defraud.",
  "Pecuniary": "Relating to or consisting of money (e.g., pecuniary damages)."
}

function TooltipWord({ text, explanation }) {
  const [show, setShow] = useState(false)
  const [coords, setCoords] = useState({ x: 0, y: 0 })

  const handleEnter = (e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    setCoords({ x: rect.left + rect.width / 2, y: rect.top })
    setShow(true)
  }

  useEffect(() => {
    const handleScroll = () => setShow(false)
    if (show) window.addEventListener('scroll', handleScroll, true)
    return () => window.removeEventListener('scroll', handleScroll, true)
  }, [show])

  return (
    <>
      <span
        style={{
          position: 'relative',
          display: 'inline-block',
          borderBottom: '1px dashed var(--gold)',
          cursor: 'help',
          color: 'var(--gold)',
          fontWeight: 500
        }}
        onMouseEnter={handleEnter}
        onMouseLeave={() => setShow(false)}
      >
        {text}
      </span>
      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {show && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 2 }}
              transition={{ duration: 0.15 }}
              style={{
                position: 'fixed', bottom: window.innerHeight - coords.y + 10, left: coords.x, transform: 'translateX(-50%)',
                padding: '14px 18px', background: 'rgba(20, 20, 26, 0.98)',
                backdropFilter: 'blur(10px)',
                border: '1px solid rgba(255, 185, 55, 0.3)', borderRadius: 8, fontSize: 13,
                fontFamily: 'var(--font-body)', color: '#f5f5f5',
                width: 'max-content', maxWidth: 260, zIndex: 999999,
                boxShadow: '0 12px 40px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,185,55,0.1) inset', 
                textAlign: 'left', lineHeight: 1.6, pointerEvents: 'none',
              }}>
              <strong style={{
                display: 'flex', alignItems: 'center', gap: 6, color: 'var(--gold)',
                marginBottom: 6, fontFamily: 'var(--font-mono)', textTransform: 'uppercase',
                fontSize: 10, letterSpacing: '0.05em'
              }}>
                <BookOpen size={12} /> Legal Definition
              </strong>
              <span style={{ textTransform: 'none', letterSpacing: 'normal' }}>
                {explanation}
              </span>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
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
