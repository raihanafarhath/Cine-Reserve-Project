/**
 * UserForm — controlled form for Add / Edit user.
 *
 * Props:
 *   values    — { fullName, email, password, phoneNumber, gender, roleId, dateOfBirth }
 *   onChange(field, value)
 *   errors    — { fullName?, email?, password?, phoneNumber?, gender?, roleId?, dateOfBirth? }
 *   isEdit    — boolean (hides email + password + role on edit)
 */

import { useState } from 'react'

const GENDERS = ['MALE', 'FEMALE', 'OTHER']
const ROLES   = [
  { label: 'Customer',      value: 3 },
  { label: 'Front Officer', value: 2 },
  { label: 'Admin',         value: 1 },
]

const minDob = (() => {
  const d = new Date()
  d.setFullYear(d.getFullYear() - 100)
  return d.toISOString().split('T')[0]
})()

const maxDob = (() => {
  const d = new Date()
  d.setFullYear(d.getFullYear() - 10)
  return d.toISOString().split('T')[0]
})()

export default function UserForm({ values, onChange, errors = {}, isEdit = false }) {
  const [showPassword, setShowPassword] = useState(false)

  function inp(field) {
    return {
      className: `fctl${errors[field] ? ' err' : ''}`,
      value:     values[field] ?? '',
      onChange:  e => onChange(field, e.target.value),
    }
  }

  return (
    <div className="form-grid">

      {/* Full Name */}
      <div className="form-group">
        <label className="flabel">
          Full Name <span style={{ color: 'var(--red)' }}>*</span>
        </label>
        <input
          {...inp('fullName')}
          placeholder="e.g. Raihana Farhath"
          maxLength={100}
        />
        {errors.fullName
          ? <span className="ferr show">{errors.fullName}</span>
          : <span className="fhint">Max 100 characters</span>}
      </div>

      {/* Email — only on add */}
      {!isEdit && (
        <div className="form-group">
          <label className="flabel">
            Email <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <input
            {...inp('email')}
            type="email"
            placeholder="user@example.com"
            autoComplete="off"
          />
          {errors.email
            ? <span className="ferr show">{errors.email}</span>
            : <span className="fhint">Must be a valid email address</span>}
        </div>
      )}

      {/* Password — only on add */}
      {!isEdit && (
        <div className="form-group">
          <label className="flabel">
            Password <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <div style={{ position: 'relative' }}>
            <input
              {...inp('password')}
              type={showPassword ? 'text' : 'password'}
              placeholder="Min 8 characters"
              autoComplete="new-password"
              style={{ paddingRight: '2.4rem' }}
            />
            <button
              type="button"
              onClick={() => setShowPassword(prev => !prev)}
              title={showPassword ? 'Hide password' : 'Show password'}
              style={{
                position:   'absolute',
                right:      '0.6rem',
                top:        '50%',
                transform:  'translateY(-50%)',
                background: 'none',
                border:     'none',
                cursor:     'pointer',
                padding:    '0 2px',
                color:      'var(--muted)',
                display:    'flex',
                alignItems: 'center',
              }}
            >
              <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}
                 style={{ fontSize: '1rem' }} />
            </button>
          </div>
          {errors.password
            ? <span className="ferr show">{errors.password}</span>
            : <span className="fhint">At least 8 characters</span>}
        </div>
      )}

      {/* Phone Number */}
      <div className="form-group">
        <label className="flabel">
          Phone Number <span style={{ color: 'var(--red)' }}>*</span>
        </label>
        <input
          {...inp('phoneNumber')}
          placeholder="10–15 digit number"
          maxLength={15}
          inputMode="numeric"
        />
        {errors.phoneNumber
          ? <span className="ferr show">{errors.phoneNumber}</span>
          : <span className="fhint">Numbers only, 10–15 digits</span>}
      </div>

      {/* Gender */}
      <div className="form-group">
        <label className="flabel">Gender</label>
        <select {...inp('gender')}>
          <option value="">— Select —</option>
          {GENDERS.map(g => (
            <option key={g} value={g}>
              {g.charAt(0) + g.slice(1).toLowerCase()}
            </option>
          ))}
        </select>
        {errors.gender && <span className="ferr show">{errors.gender}</span>}
      </div>

      {/* Date of Birth */}
      <div className="form-group">
        <label className="flabel">Date of Birth</label>
        <input
          type="date"
          min={minDob}
          max={maxDob}
          className={`fctl${errors.dateOfBirth ? ' err' : ''}`}
          value={values.dateOfBirth ?? ''}
          onChange={e => onChange('dateOfBirth', e.target.value)}
        />
        {errors.dateOfBirth
          ? <span className="ferr show">{errors.dateOfBirth}</span>
          : <span className="fhint">Optional — must be at least 10 years ago</span>}
      </div>

      {/* Role — only on add, NOT shown on edit */}
      {!isEdit && (
        <div className="form-group">
          <label className="flabel">
            Role <span style={{ color: 'var(--red)' }}>*</span>
          </label>
          <select
            className={`fctl${errors.roleId ? ' err' : ''}`}
            value={values.roleId ?? ''}
            onChange={e => onChange('roleId', e.target.value ? Number(e.target.value) : '')}
          >
            <option value="">— Select Role —</option>
            {ROLES.map(r => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          {errors.roleId && <span className="ferr show">{errors.roleId}</span>}
        </div>
      )}

    </div>
  )
}