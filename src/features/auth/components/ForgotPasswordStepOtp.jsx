import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../../context/AuthContext'

export default function ForgotPasswordStepOtp({ email, onNext, onBack }) {
  const { sendOtp, verifyOtp, loading } = useAuth()

  const [entered,   setEntered]   = useState('')
  const [error,     setError]     = useState('')
  const [seconds,   setSeconds]   = useState(60)
  const [canResend, setCanResend] = useState(false)
  const [resending, setResending] = useState(false)
  const timerRef = useRef(null)

  function startTimer() {
    setSeconds(60)
    setCanResend(false)
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setSeconds(s => {
        if (s <= 1) { clearInterval(timerRef.current); setCanResend(true); return 0 }
        return s - 1
      })
    }, 1000)
  }

  useEffect(() => { startTimer(); return () => clearInterval(timerRef.current) }, [])

  async function handleResend() {
    setResending(true)
    const result = await sendOtp(email)
    setResending(false)
    if (result.success) {
      setEntered(''); setError(''); startTimer()
    } else {
      setError(result.error)
    }
  }

  async function handleSubmit(ev) {
    ev.preventDefault()
    if (!entered.trim()) { setError('Please enter the OTP.'); return }
    if (entered.trim().length !== 6) { setError('OTP must be 6 digits.'); return }
    setError('')

    const result = await verifyOtp(email, entered.trim())
    if (result.success) {
      clearInterval(timerRef.current)
      onNext()
    } else {
      setError(result.error)
      setEntered('')
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="text-center mb-3" style={{ color: '#3a3a3a', fontSize: '0.88rem' }}>
        OTP sent to the mobile number linked with <strong>{email}</strong>
      </p>

      <div className="input-icon mb-2">
        <i className="bi bi-key-fill"></i>
        <input type="text" placeholder="Enter 6-digit OTP" maxLength={6}
          value={entered}
          onChange={e => { setEntered(e.target.value.replace(/\D/g, '')); setError('') }}
          style={{ borderColor: error ? '#dc3545' : '', letterSpacing: 4, fontSize: '1.1rem' }} />
        {error && <div className="invalid-msg" style={{ display: 'block' }}>{error}</div>}
      </div>

      <div className="d-flex align-items-center justify-content-between mb-3">
        <span style={{ fontSize: '0.8rem', color: '#6b6560' }}>
          {!canResend ? `Resend OTP in ${seconds}s` : ''}
        </span>
        <button type="button" className="btn btn-outline-warning btn-sm"
          disabled={!canResend || resending} onClick={handleResend}>
          {resending
            ? <span className="spinner-border spinner-border-sm me-1"></span>
            : null}
          Resend OTP
        </button>
      </div>

      <div className="d-flex flex-column align-items-center gap-2">
        <button type="submit" className="btn btn-warning px-4" disabled={loading}>
          {loading && <span className="spinner-border spinner-border-sm me-2"></span>}
          Verify OTP
        </button>
        <button type="button" className="btn btn-outline-secondary px-4" onClick={onBack}>
          <i className="bi bi-arrow-left me-2"></i>Back
        </button>
      </div>
    </form>
  )
}