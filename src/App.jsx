import { useState } from 'react'
import './index.css'
import Header from './components/Header'
import StepNav from './components/StepNav'
import Landing from './components/Landing'
import IntakeForm from './components/IntakeForm'
import PrecedentsPanel from './components/PrecedentsPanel'
import BatnaCalculator from './components/BatnaCalculator'
import NegotiationArena from './components/NegotiationArena'
import SettlementDraft from './components/SettlementDraft'

const STEPS = [
  { id: 1, label: 'Intake', code: 'INTAKE' },
  { id: 2, label: 'Precedents', code: 'PREC' },
  { id: 3, label: 'BATNA', code: 'BATNA' },
  { id: 4, label: 'Negotiate', code: 'NEG' },
  { id: 5, label: 'Settlement', code: 'SETTLE' },
]

// Seed case for the form pre-fill
const SEED_CASE = {
  caseId: '',
  party1: 'Ravi Shankar',
  party2: 'Precision Tools Pvt. Ltd.',
  disputeType: 'MSME Supply Dispute',
  amount: 280000,
  currency: '₹',
  keyFacts: [
    'Supply agreement signed in Jan 2025 for industrial components',
    'Components delivered with alleged manufacturing defects',
    'Defect liability clause disputed (Clause 8.3)',
    'Business loss claimed due to production stoppage',
    'No written communication from supplier for 4 months after dispute raised',
  ],
  disputedClause: 'Clause 8.3 — Defect Liability for Latent Defects',
  forum: 'MSME Samadhaan Facilitation Council',
}

import { AnimatePresence, motion } from 'framer-motion'

export default function App() {
  const [step, setStep] = useState(0)
  const [caseData, setCaseData] = useState(SEED_CASE)

  // Shared API results passed between screens
  const [intakeResult, setIntakeResult] = useState(null)
  const [precedentsData, setPrecedents] = useState(null)
  const [batnaResult, setBatnaResult] = useState(null)
  const [finalSettlement, setFinalSettlement] = useState(0)
  const [legaleseEnabled, setLegaleseEnabled] = useState(false)

  const goNext = () => setStep(s => Math.min(s + 1, STEPS.length))
  const goBack = () => setStep(s => Math.max(s - 1, 1))
  const goTo = (n) => { if (n <= step) setStep(n) }

  const handleMouseMove = (e) => {
    const root = document.documentElement;
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    root.style.setProperty('--mouse-x', `${x}%`);
    root.style.setProperty('--mouse-y', `${y}%`);
  }

  return (
    <div 
      onMouseMove={handleMouseMove}
      style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}
    >
      <div className="scanner-overlay" />
      {step > 0 && <Header legaleseEnabled={legaleseEnabled} setLegaleseEnabled={setLegaleseEnabled} />}
      {step > 0 && <StepNav steps={STEPS} current={step} goTo={goTo} />}

      <main style={{ flex: 1, padding: step === 0 ? '0' : '32px 24px', maxWidth: step === 0 ? '100%' : 900, margin: '0 auto', width: '100%', position: 'relative', zIndex: 10 }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3, ease: 'easeOut' }}
            style={{ width: '100%' }}
          >
            {step === 0 && <Landing onStart={() => setStep(1)} />}
            {step === 1 && (
              <IntakeForm
                caseData={caseData} setCaseData={setCaseData}
                onNext={goNext}
                setIntakeResult={setIntakeResult}
                setPrecedents={setPrecedents}
                legaleseEnabled={legaleseEnabled}
              />
            )}
            {step === 2 && (
              <PrecedentsPanel
                precedentsData={precedentsData} caseData={caseData}
                legaleseEnabled={legaleseEnabled}
                onNext={goNext} onBack={goBack}
              />
            )}
            {step === 3 && (
              <BatnaCalculator
                caseData={caseData} intakeResult={intakeResult} precedentsData={precedentsData}
                setBatnaResult={setBatnaResult}
                legaleseEnabled={legaleseEnabled}
                onNext={goNext} onBack={goBack}
              />
            )}
            {step === 4 && (
              <NegotiationArena
                caseData={caseData} intakeResult={intakeResult} precedentsData={precedentsData}
                setFinalSettlement={setFinalSettlement}
                legaleseEnabled={legaleseEnabled}
                onNext={goNext} onBack={goBack}
              />
            )}
            {step === 5 && (
              <SettlementDraft
                caseData={caseData} intakeResult={intakeResult}
                precedentsData={precedentsData}
                legaleseEnabled={legaleseEnabled}
                settlementAmount={finalSettlement || Math.round(caseData.amount * 0.625)}
                onBack={goBack}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      <footer style={{ textAlign: 'center', padding: '24px', borderTop: '1px solid var(--border)', color: 'var(--text-muted)', fontSize: 12, fontFamily: 'var(--font-mono)' }}>
        NyayBot v2.0 — Proprietary AI Engine &nbsp;·&nbsp; Inno-AI 2026, VIT Vellore &nbsp;·&nbsp; Decision support, not legal advice
      </footer>
    </div>
  )
}
