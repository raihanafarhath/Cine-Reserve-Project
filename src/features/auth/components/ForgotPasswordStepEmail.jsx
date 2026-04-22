import { useState } from 'react'

export default function ForgotPasswordStepEmail({ onNext, onBack }) {
  const [email,  setEmail]  = useState('')
  const [error,  setError]  = useState('')
  const [loading,setLoading]= useState(false)

  async function handleSubmit(ev) {
    ev.preventDefault()
    if (!email.trim()) { setError('Field cannot be empty.'); return }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('Enter a valid email.'); return }
    setError('')
    setLoading(true)
    // OTP is generated client side for the demo flow matching your HTML
    // In production the backend sends the email
    const otp = String(Math.floor(100000 + Math.random() * 900000))
    setTimeout(() => { setLoading(false); onNext(email, otp) }, 500)
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="text-center mb-3" style={{ color: '#3a3a3a', fontSize: '0.88rem' }}>
        Enter your registered email to receive an OTP.
      </p>
      <div className="input-icon mb-3">
        <i className="bi bi-envelope-fill"></i>
        <input type="email" placeholder="Enter your registered email"
          value={email} onChange={e => setEmail(e.target.value)}
          style={{ borderColor: error ? '#dc3545' : '' }} />
        {error && <div className="invalid-msg" style={{ display: 'block' }}>{error}</div>}
      </div>
      <button type="submit" className="btn btn-warning w-100 mb-2" disabled={loading}>
        {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
        Send OTP
      </button>
      <button type="button" className="btn btn-outline-secondary w-100" onClick={onBack}>
        <i className="bi bi-arrow-left me-2"></i>Back to Login
      </button>
    </form>
  )
}