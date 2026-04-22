import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { loginThunk } from '../../../store/auth/authThunks'
import { clearError } from '../../../store/auth/authSlice'
import { useToast } from '../../../context/ToastContext'

export default function LoginForm({ onSwitchToSignup, onSwitchToForgot, onClose }) {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const toast    = useToast()
  const { loading, error } = useSelector(s => s.auth)

  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [errors,   setErrors]   = useState({})
  const [touched,  setTouched]  = useState({})

  // ── Validation rules ──────────────────────────────────────────────────────
  function validate(fields = {}) {
    const em = fields.email    ?? email
    const pw = fields.password ?? password
    const e  = {}

    // Email
    if (!em.trim())
      e.email = 'Email is required.'
    else if (em.trim().length > 254)
      e.email = 'Email address is too long.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.trim()))
      e.email = 'Please enter a valid email address.'

    // Password
    if (!pw)
      e.password = 'Password is required.'
    else if (pw.length < 8)
      e.password = 'Password must be at least 8 characters.'

    return e
  }

  // Live validation on blur
  function handleBlur(field) {
    setTouched(prev => ({ ...prev, [field]: true }))
    const e = validate()
    setErrors(prev => ({ ...prev, [field]: e[field] || null }))
  }

  // Live validation on change (only after field has been touched)
  function handleEmailChange(val) {
    setEmail(val)
    if (touched.email) {
      const e = validate({ email: val })
      setErrors(prev => ({ ...prev, email: e.email || null }))
    }
  }

  function handlePasswordChange(val) {
    setPassword(val)
    if (touched.password) {
      const e = validate({ password: val })
      setErrors(prev => ({ ...prev, password: e.password || null }))
    }
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  async function handleSubmit(ev) {
    ev.preventDefault()
    dispatch(clearError())

    // Mark all fields as touched so errors show
    setTouched({ email: true, password: true })
    const e = validate()
    if (Object.keys(e).length) {
      setErrors(e)
      toast.error('Please fix the errors before submitting.')
      return
    }

    setErrors({})

    const result = await dispatch(loginThunk({ email: email.trim(), password }))

    if (loginThunk.fulfilled.match(result)) {
      toast.success('Welcome back! Logged in successfully.')
      onClose?.()
      const role = result.payload.role
      setTimeout(() => {
        navigate(role === 'ADMIN' ? '/admin/dashboard' : '/home')
      }, 0)
    } else {
      // Error message comes from Redux (set by the thunk/slice)
      const msg = result.payload || 'Login failed. Please check your credentials.'
      toast.error(msg)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="text-center mb-4">
        <img
          src="https://res.cloudinary.com/dbesqb2nu/image/upload/q_auto/f_auto/v1776238234/logo_oqwvnu.png"
          height="45"
          alt="logo"
        />
        <h4 className="mt-3" style={{ color: '#1a1a2e' }}>WELCOME BACK</h4>
      </div>

      {/* Email */}
      <div className="input-icon mb-3">
        <i className="bi bi-envelope-fill"></i>
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={e => handleEmailChange(e.target.value)}
          onBlur={() => handleBlur('email')}
          style={{ borderColor: errors.email ? '#dc3545' : '' }}
          autoComplete="email"
        />
        {errors.email && (
          <div className="invalid-msg" style={{ display: 'block' }}>
            <i className="bi bi-exclamation-circle me-1"></i>{errors.email}
          </div>
        )}
      </div>

      {/* Password */}
      <div className="input-icon mb-2">
        <i className="bi bi-lock-fill"></i>
        <input
          type={showPass ? 'text' : 'password'}
          placeholder="Enter your password"
          value={password}
          onChange={e => handlePasswordChange(e.target.value)}
          onBlur={() => handleBlur('password')}
          style={{ borderColor: errors.password ? '#dc3545' : '' }}
          autoComplete="current-password"
        />
        <i
          className={`bi ${showPass ? 'bi-eye-fill' : 'bi-eye-slash-fill'} toggle-password`}
          onClick={() => setShowPass(p => !p)}
        ></i>
        {errors.password && (
          <div className="invalid-msg" style={{ display: 'block' }}>
            <i className="bi bi-exclamation-circle me-1"></i>{errors.password}
          </div>
        )}
      </div>

      <div className="text-end mb-3">
        <a
          href="#"
          className="text-warning"
          style={{ fontSize: '0.85rem' }}
          onClick={e => { e.preventDefault(); onSwitchToForgot?.() }}
        >
          Forgot Password?
        </a>
      </div>

      <button type="submit" className="btn btn-warning w-100 mb-2" disabled={loading}>
        {loading && <span className="spinner-border spinner-border-sm me-2"></span>}
        Login
      </button>

      <button
        type="button"
        className="btn btn-outline-secondary w-100 mb-3"
        onClick={onClose}
      >
        <i className="bi bi-arrow-left me-2"></i>Back to Home
      </button>

      <p className="text-center mb-0" style={{ color: '#3a3a3a', fontSize: '0.88rem' }}>
        Don&apos;t have an account?{' '}
        <a href="#" className="text-warning" onClick={e => { e.preventDefault(); onSwitchToSignup?.() }}>
          Sign Up
        </a>
      </p>
    </form>
  )
}