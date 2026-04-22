import { useState, useEffect, useRef } from 'react'

export default function ForgotPasswordStepOtp({ email, otp, onNext, onBack }) {
  const [entered, setEntered]   = useState('')
  const [error,   setError]     = useState('')
  const [seconds, setSeconds]   = useState(60)
  const [canResend, setCanResend] = useState(false)
  const [currentOtp, setCurrentOtp] = useState(otp)
  const timerRef = useRef(null)

  function startTimer() {
    setSeconds(60); setCanResend(false)
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) { clearInterval(timerRef.current); setCanResend(true); return 0 }
        return s - 1
      })
    }, 1000)
  }

  useEffect(() => { startTimer(); return () => clearInterval(timerRef.current) }, [])

  function handleResend() {
    const newOtp = String(Math.floor(100000 + Math.random() * 900000))
    setCurrentOtp(newOtp); setEntered(''); setError(''); startTimer()
  }

  function handleSubmit(ev) {
    ev.preventDefault()
    if (!entered.trim()) { setError('Please enter the OTP.'); return }
    if (entered !== currentOtp) { setError('Incorrect OTP. Please try again.'); setEntered(''); return }
    setError(''); clearInterval(timerRef.current); onNext()
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="text-center mb-2" style={{ color: '#3a3a3a', fontSize: '0.88rem' }}>
        OTP sent to <strong>{email}</strong>
      </p>

      {/* OTP display banner — matches your original HTML */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10,
        background:'#f0f4ff', border:'1px dashed #1b2a4a', borderRadius:10,
        padding:'12px 16px', marginBottom:14 }}>
        <i className="bi bi-shield-lock-fill" style={{ color:'#1b2a4a', fontSize:'1.2rem' }}></i>
        <span style={{ fontSize:'0.85rem', color:'#3a3a3a' }}>Your OTP is:</span>
        <span style={{ fontSize:'1.5rem', fontWeight:800, letterSpacing:6, color:'#1b2a4a', fontFamily:'monospace' }}>
          {currentOtp}
        </span>
      </div>

      <div className="input-icon mb-2">
        <i className="bi bi-key-fill"></i>
        <input type="text" placeholder="Enter 6-digit OTP" maxLength={6}
          value={entered} onChange={e => setEntered(e.target.value)}
          style={{ borderColor: error ? '#dc3545' : '' }} />
        {error && <div className="invalid-msg" style={{ display: 'block' }}>{error}</div>}
      </div>

      <div className="d-flex align-items-center justify-content-between mb-3">
        <span style={{ fontSize:'0.8rem', color:'#6b6560' }}>
          {!canResend ? `Resend OTP in ${seconds}s` : ''}
        </span>
        <button type="button" className="btn btn-outline-warning btn-sm"
          disabled={!canResend} onClick={handleResend}>
          Resend OTP
        </button>
      </div>

      <button type="submit" className="btn btn-warning w-100 mb-2">Verify OTP</button>
      <button type="button" className="btn btn-outline-secondary w-100" onClick={onBack}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </button>
    </form>
  )
}