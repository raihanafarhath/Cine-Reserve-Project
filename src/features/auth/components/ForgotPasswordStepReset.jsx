import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { forgotPasswordThunk } from '../../../store/auth/authThunks'
import { useToast } from '../../../context/ToastContext'   // ← 1. IMPORT

export default function ForgotPasswordStepReset({ email, onSuccess, onBack }) {
  const dispatch = useDispatch()
  const toast    = useToast()                              // ← 2. GET TOAST
  const { loading } = useSelector(s => s.auth)

  const [newPass,     setNewPass]     = useState('')
  const [confirmPass, setConfirmPass] = useState('')
  const [showNew,     setShowNew]     = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors,      setErrors]      = useState({})

  async function handleSubmit(ev) {
    ev.preventDefault()
    const e = {}
    if (!newPass)                    e.newPass     = 'Field cannot be empty.'
    else if (newPass.length < 8)     e.newPass     = 'Minimum 8 characters required.'
    if (!confirmPass)                e.confirmPass = 'Field cannot be empty.'
    else if (confirmPass !== newPass) e.confirmPass = "Passwords don't match."

    if (Object.keys(e).length) {
      setErrors(e)
      toast.error('Please fix the errors before submitting.')  // ← 3a. VALIDATION FAIL
      return
    }

    setErrors({})
    const result = await dispatch(forgotPasswordThunk({ email, newPassword: newPass }))

    if (forgotPasswordThunk.fulfilled.match(result)) {
      toast.success('Password reset successfully! Please log in.')  // ← 3b. SUCCESS
      onSuccess()
    } else {
      const msg = result.payload || 'Something went wrong. Please try again.'
      toast.error(msg)                                              // ← 3c. API ERROR
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <p className="text-center mb-3" style={{ color: '#3a3a3a', fontSize: '0.88rem' }}>
        OTP verified! Set your new password.
      </p>

      {/* apiError div is REMOVED — toast replaces it */}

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

      <button type="submit" className="btn btn-warning w-100 mb-2" disabled={loading}>
        {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
        Reset Password
      </button>
      <button type="button" className="btn btn-outline-secondary w-100" onClick={onBack}>
        <i className="bi bi-arrow-left me-2"></i>Back
      </button>
    </form>
  )
}