import { useState } from 'react'
import { useAuth } from '../../../context/AuthContext'

export default function ForgotPasswordStepEmail({ onNext, onBack }) {
  const { sendOtp, loading } = useAuth()
  const [email, setEmail]   = useState('')
  const [error, setError]   = useState('')

  async function handleSubmit(ev) {
    ev.preventDefault()
    if (!email.trim()) { setError('Field cannot be empty.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email.'); return }
    setError('')

    const result = await sendOtp(email.trim())
    if (result.success) {
      onNext(email.trim())          // ← no otp passed anymore
    } else {
      setError(result.error)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="text-center mb-3" style={{ color: '#3a3a3a', fontSize: '0.88rem' }}>
        Enter your registered email. An OTP will be sent to your linked mobile number.
      </p>
      <div className="input-icon mb-3">
        <i className="bi bi-envelope-fill"></i>
        <input type="email" placeholder="Enter your registered email"
          value={email} onChange={e => { setEmail(e.target.value); setError('') }}
          style={{ borderColor: error ? '#dc3545' : '' }} />
        {error && <div className="invalid-msg" style={{ display: 'block' }}>{error}</div>}
      </div>
      <div className="text-center d-flex flex-column align-items-center gap-2">
        <button type="submit" className="btn btn-warning px-4" disabled={loading}>
          {loading && <span className="spinner-border spinner-border-sm me-2"></span>}
          Send OTP
        </button>
        <button type="button" className="btn btn-outline-secondary px-4" onClick={onBack}>
          <i className="bi bi-arrow-left me-2"></i>Back to Login
        </button>
      </div>
    </form>
  )
}