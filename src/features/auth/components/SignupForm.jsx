import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { registerThunk } from '../../../store/auth/authThunks'
import { clearError, clearRegisterSuccess } from '../../../store/auth/authSlice'
import { useToast } from '../../../context/ToastContext'

const MAX_DATE = new Date()
const MIN_DATE = new Date()
MIN_DATE.setFullYear(MIN_DATE.getFullYear() - 120)

export default function SignupForm({ onSwitchToLogin, onClose }) {
  const dispatch = useDispatch()
  const toast    = useToast()
  const { loading, error, registerSuccess } = useSelector(s => s.auth)

  const [form, setForm] = useState({
    fullName: '', phoneNumber: '', email: '',
    password: '', confirmPassword: '', dateOfBirth: '', gender: ''
  })
  const [showPass,    setShowPass]    = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [errors,      setErrors]      = useState({})
  const [touched,     setTouched]     = useState({})

  // ── Handle registerSuccess from Redux ─────────────────────────────────────
  if (registerSuccess) {
    dispatch(clearRegisterSuccess())
    toast.success('Account created! Please log in.')
    setTimeout(() => onSwitchToLogin?.(), 100)
  }

  function set(k, v) {
    setForm(f => ({ ...f, [k]: v }))
    if (touched[k]) {
      const e = validateField(k, v)
      setErrors(prev => ({ ...prev, [k]: e || null }))
    }
  }

  function handleBlur(key) {
    setTouched(prev => ({ ...prev, [key]: true }))
    const e = validateField(key, form[key])
    setErrors(prev => ({ ...prev, [key]: e || null }))
  }

  // ── Per-field validation ──────────────────────────────────────────────────
  function validateField(key, value = form[key]) {
    switch (key) {
      case 'fullName':
        if (!value.trim()) return 'Full name is required.'
        if (value.trim().length < 2) return 'Name must be at least 2 characters.'
        if (value.trim().length > 60) return 'Name is too long (max 60 characters).'
        if (!/^[A-Za-z\s'-]+$/.test(value.trim())) return 'Name can only contain letters, spaces, hyphens, and apostrophes.'
        return null

      case 'phoneNumber':
        if (!value.trim()) return 'Phone number is required.'
        if (!/^[6-9]\d{9}$/.test(value.trim())) return 'Enter a valid 10-digit Indian mobile number.'
        return null

      case 'email':
        if (!value.trim()) return 'Email is required.'
        if (value.trim().length > 254) return 'Email address is too long.'
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return 'Enter a valid email address.'
        return null

      case 'password': {
        if (!value) return 'Password is required.'
        if (value.length < 8) return 'Password must be at least 8 characters.'
        if (value.length > 128) return 'Password is too long.'
        if (!/[A-Z]/.test(value)) return 'Password must contain at least one uppercase letter.'
        if (!/[a-z]/.test(value)) return 'Password must contain at least one lowercase letter.'
        if (!/\d/.test(value)) return 'Password must contain at least one number.'
        return null
      }

      case 'confirmPassword':
        if (!value) return 'Please confirm your password.'
        if (value !== form.password) return "Passwords don't match."
        return null

      case 'dateOfBirth': {
        if (!value) return 'Date of birth is required.'
        const dob = new Date(value)
        if (isNaN(dob)) return 'Enter a valid date.'
        if (dob >= MAX_DATE) return "Date of birth can't be in the future."
        if (dob <= MIN_DATE) return 'Enter a realistic date of birth.'
        const age = Math.floor((MAX_DATE - dob) / (365.25 * 24 * 60 * 60 * 1000))
        if (age < 13) return 'You must be at least 13 years old to register.'
        return null
      }

      case 'gender':
        if (!value) return 'Please select your gender.'
        return null

      default:
        return null
    }
  }

  // ── Full form validation ──────────────────────────────────────────────────
  function validate() {
    const keys = ['fullName', 'phoneNumber', 'email', 'password', 'confirmPassword', 'dateOfBirth', 'gender']
    const e = {}
    keys.forEach(k => {
      const err = validateField(k, form[k])
      if (err) e[k] = err
    })
    return e
  }

  // ── Submit ────────────────────────────────────────────────────────────────
  async function handleSubmit(ev) {
    ev.preventDefault()
    dispatch(clearError())

    // Mark all touched
    setTouched({ fullName:true, phoneNumber:true, email:true, password:true, confirmPassword:true, dateOfBirth:true, gender:true })
    const e = validate()
    if (Object.keys(e).length) {
      setErrors(e)
      toast.error('Please fill in all fields correctly.')
      return
    }

    setErrors({})
    const { confirmPassword, ...payload } = form
    const result = await dispatch(registerThunk(payload))

    if (!registerThunk.fulfilled.match(result)) {
      const msg = result.payload || 'Registration failed. Please try again.'
      toast.error(msg)
    }
    // Success is handled above via registerSuccess selector
  }

  // ── Password strength indicator ───────────────────────────────────────────
  function getPasswordStrength(pw) {
    if (!pw) return null
    let score = 0
    if (pw.length >= 8)          score++
    if (pw.length >= 12)         score++
    if (/[A-Z]/.test(pw))        score++
    if (/[a-z]/.test(pw))        score++
    if (/\d/.test(pw))           score++
    if (/[^A-Za-z0-9]/.test(pw)) score++
    if (score <= 2) return { label: 'Weak',   color: '#dc3545', width: '33%' }
    if (score <= 4) return { label: 'Medium', color: '#ffc107', width: '66%' }
    return                       { label: 'Strong', color: '#2ecc71', width: '100%' }
  }

  const pwStrength = getPasswordStrength(form.password)

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="text-center mb-4">
        <img
          src="https://res.cloudinary.com/dbesqb2nu/image/upload/q_auto/f_auto/v1776238234/logo_oqwvnu.png"
          height="45"
          alt="logo"
        />
        <h4 className="mt-3" style={{ color: '#1a1a2e' }}>CREATE ACCOUNT</h4>
      </div>

      {error && (
        <div className="alert py-2 mb-3" style={{ background: '#fff0f0', border: '1px solid #dc3545', borderRadius: 8, color: '#dc3545', fontSize: '0.85rem' }}>
          {error}
        </div>
      )}

      {/* Full Name */}
      <div className="input-icon mb-3">
        <i className="bi bi-person-fill"></i>
        <input type="text" placeholder="Enter your full name"
          value={form.fullName}
          onChange={e => set('fullName', e.target.value)}
          onBlur={() => handleBlur('fullName')}
          style={{ borderColor: errors.fullName ? '#dc3545' : '' }}
          autoComplete="name" />
        {errors.fullName && <div className="invalid-msg" style={{ display: 'block' }}><i className="bi bi-exclamation-circle me-1"></i>{errors.fullName}</div>}
      </div>

      {/* Phone */}
      <div className="input-icon mb-3">
        <i className="bi bi-telephone-fill"></i>
        <input type="tel" placeholder="Enter your 10-digit mobile number"
          value={form.phoneNumber}
          onChange={e => set('phoneNumber', e.target.value.replace(/\D/g, '').slice(0, 10))}
          onBlur={() => handleBlur('phoneNumber')}
          style={{ borderColor: errors.phoneNumber ? '#dc3545' : '' }}
          autoComplete="tel" maxLength={10} />
        {errors.phoneNumber && <div className="invalid-msg" style={{ display: 'block' }}><i className="bi bi-exclamation-circle me-1"></i>{errors.phoneNumber}</div>}
      </div>

      {/* Email */}
      <div className="input-icon mb-3">
        <i className="bi bi-envelope-fill"></i>
        <input type="email" placeholder="Enter your email"
          value={form.email}
          onChange={e => set('email', e.target.value)}
          onBlur={() => handleBlur('email')}
          style={{ borderColor: errors.email ? '#dc3545' : '' }}
          autoComplete="email" />
        {errors.email && <div className="invalid-msg" style={{ display: 'block' }}><i className="bi bi-exclamation-circle me-1"></i>{errors.email}</div>}
      </div>

      {/* Password */}
      <div className="input-icon mb-1">
        <i className="bi bi-lock-fill"></i>
        <input type={showPass ? 'text' : 'password'} placeholder="Create a password"
          value={form.password}
          onChange={e => set('password', e.target.value)}
          onBlur={() => handleBlur('password')}
          style={{ borderColor: errors.password ? '#dc3545' : '' }}
          autoComplete="new-password" />
        <i className={`bi ${showPass ? 'bi-eye-fill' : 'bi-eye-slash-fill'} toggle-password`}
          onClick={() => setShowPass(p => !p)}></i>
        {errors.password && <div className="invalid-msg" style={{ display: 'block' }}><i className="bi bi-exclamation-circle me-1"></i>{errors.password}</div>}
      </div>

      {/* Password strength bar */}
      {form.password && pwStrength && (
        <div style={{ marginBottom: 12 }}>
          <div style={{ height: 4, background: '#e0e0e0', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: pwStrength.width,
              background: pwStrength.color,
              borderRadius: 4,
              transition: 'width 0.3s ease, background 0.3s ease'
            }} />
          </div>
          <span style={{ fontSize: '0.75rem', color: pwStrength.color, fontWeight: 600 }}>
            {pwStrength.label} password
          </span>
        </div>
      )}

      {/* Confirm Password */}
      <div className="input-icon mb-3">
        <i className="bi bi-lock-fill"></i>
        <input type={showConfirm ? 'text' : 'password'} placeholder="Confirm your password"
          value={form.confirmPassword}
          onChange={e => set('confirmPassword', e.target.value)}
          onBlur={() => handleBlur('confirmPassword')}
          style={{ borderColor: errors.confirmPassword ? '#dc3545' : '' }}
          autoComplete="new-password" />
        <i className={`bi ${showConfirm ? 'bi-eye-fill' : 'bi-eye-slash-fill'} toggle-password`}
          onClick={() => setShowConfirm(p => !p)}></i>
        {errors.confirmPassword && <div className="invalid-msg" style={{ display: 'block' }}><i className="bi bi-exclamation-circle me-1"></i>{errors.confirmPassword}</div>}
      </div>

      {/* Date of Birth */}
      <div className="input-icon mb-3">
        <i className="bi bi-calendar-fill"></i>
        <input type="date" value={form.dateOfBirth}
          max={MAX_DATE.toISOString().split('T')[0]}
          onChange={e => set('dateOfBirth', e.target.value)}
          onBlur={() => handleBlur('dateOfBirth')}
          style={{ borderColor: errors.dateOfBirth ? '#dc3545' : '' }} />
        {errors.dateOfBirth && <div className="invalid-msg" style={{ display: 'block' }}><i className="bi bi-exclamation-circle me-1"></i>{errors.dateOfBirth}</div>}
      </div>

      {/* Gender */}
      <div className="mb-4">
        <label style={{ color: '#1a1a2e', fontSize: '0.9rem', marginBottom: 8, display: 'block' }}>
          Select Gender
        </label>
        <div className="d-flex gap-3">
          {['MALE', 'FEMALE', 'OTHERS'].map(g => (
            <label key={g} style={{ color: '#1a1a2e', fontSize: '0.9rem', cursor: 'pointer' }}>
              <input type="radio" name="gender" value={g}
                checked={form.gender === g}
                onChange={() => set('gender', g)} />{' '}
              {g.charAt(0) + g.slice(1).toLowerCase()}
            </label>
          ))}
        </div>
        {errors.gender && (
          <div className="invalid-msg" style={{ display: 'block', marginTop: 4 }}>
            <i className="bi bi-exclamation-circle me-1"></i>{errors.gender}
          </div>
        )}
      </div>

      <button type="submit" className="btn btn-warning w-100 mb-2" disabled={loading}>
        {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
        Sign Up
      </button>
      <button type="button" className="btn btn-outline-secondary w-100 mb-3" onClick={onClose}>
        <i className="bi bi-arrow-left me-2"></i>Back to Home
      </button>
      <p className="text-center mb-0" style={{ color: '#3a3a3a', fontSize: '0.88rem' }}>
        Already have an account?{' '}
        <a href="#" className="text-warning"
          onClick={e => { e.preventDefault(); onSwitchToLogin?.() }}>
          Login
        </a>
      </p>
    </form>
  )
}