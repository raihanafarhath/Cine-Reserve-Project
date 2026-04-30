import { useState } from 'react'
import { useAuth } from '../../../context/AuthContext'
import { useToast } from '../../../context/ToastContext'

export default function ForgotPasswordStepReset({ email, onSuccess, onBack }) {
  const { forgotPassword, loading } = useAuth()
  const toast = useToast()

  const [newPass,     setNewPass]     = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [showNew,     setShowNew]     = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors,      setErrors]      = useState({})

  async function handleSubmit(ev) {
    ev.preventDefault()
    const e = {}
    if (!newPass)                     e.newPass     = 'Field cannot be empty.'
    else if (newPass.length < 8)      e.newPass     = 'Minimum 8 characters required.'
    if (!confirmPass)                 e.confirmPass = 'Field cannot be empty.'
    else if (confirmPass !== newPass) e.confirmPass = "Passwords don't match."

    if (Object.keys(e).length) { setErrors(e); return }

    setErrors({})
    const result = await forgotPassword(email, newPass)

    if (result.success) {
      toast.success('Password reset successfully! Please log in.')
      onSuccess()
    } else {
      toast.error(result.error || 'Something went wrong. Please try again.')
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="text-center mb-3" style={{ color: '#3a3a3a', fontSize: '0.88rem' }}>
        OTP verified! Set your new password.
      </p>

      <div className="input-icon mb-3">
        <i className="bi bi-lock-fill"></i>
        <input type={showNew ? 'text' : 'password'} placeholder="Enter new password"
          value={newPass} onChange={e => setNewPass(e.target.value)}
          style={{ borderColor: errors.newPass ? '#dc3545' : '' }} />
        <i className={`bi ${showNew ? 'bi-eye-fill' : 'bi-eye-slash-fill'} toggle-password`}
          onClick={() => setShowNew(p => !p)}></i>
        {errors.newPass && <div className="invalid-msg" style={{ display: 'block' }}>{errors.newPass}</div>}
      </div>

      <div className="input-icon mb-4">
        <i className="bi bi-lock-fill"></i>
        <input type={showConfirm ? 'text' : 'password'} placeholder="Confirm new password"
          value={confirmPass} onChange={e => setConfirmPass(e.target.value)}
          style={{ borderColor: errors.confirmPass ? '#dc3545' : '' }} />
        <i className={`bi ${showConfirm ? 'bi-eye-fill' : 'bi-eye-slash-fill'} toggle-password`}
          onClick={() => setShowConfirm(p => !p)}></i>
        {errors.confirmPass && <div className="invalid-msg" style={{ display: 'block' }}>{errors.confirmPass}</div>}
      </div>

      <div className="d-flex flex-column align-items-center gap-2">
        <button type="submit" className="btn btn-warning px-4" disabled={loading}>
          {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
          Reset Password
        </button>
        <button type="button" className="btn btn-outline-secondary px-4" onClick={onBack}>
          <i className="bi bi-arrow-left me-2"></i>Back
        </button>
      </div>
    </form>
  )
}