import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { useToast } from '../../../context/ToastContext'
import userService from '../../../services/userService'
import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer from '../../../components/common/Footer'
import '../../../assets/styles/profilecss.css'

// ── Validation ────────────────────────────────────────────────────────────────
function validateField(key, value) {
  switch (key) {
    case 'fullName':
      if (!value.trim())             return 'Full name is required.'
      if (value.trim().length < 2)   return 'Name must be at least 2 characters.'
      if (value.trim().length > 100) return 'Name must not exceed 100 characters.'
      if (!/^[A-Za-z\s''-]+$/.test(value.trim())) return 'Name can only contain letters, spaces, hyphens, and apostrophes.'
      return null

    case 'phoneNumber':
      if (!value.trim())                    return 'Phone number is required.'
      if (!/^[6-9]\d{9}$/.test(value.trim())) return 'Enter a valid 10-digit Indian mobile number.'
      return null

    case 'dateOfBirth': {
      if (!value) return null  // optional
      const dob = new Date(value)
      const now = new Date()
      if (isNaN(dob))    return 'Enter a valid date.'
      if (dob >= now)    return "Date of birth can't be in the future."
      const age = Math.floor((now - dob) / (365.25 * 24 * 60 * 60 * 1000))
      if (age < 13)      return 'You must be at least 13 years old.'
      if (age > 120)     return 'Enter a realistic date of birth.'
      return null
    }

    default:
      return null
  }
}

// ── Avatar initials ────────────────────────────────────────────────────────────
function getInitials(name = '') {
  return name.trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() || '?'
}

// ── Format helpers ─────────────────────────────────────────────────────────────
function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatDateTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  })
}

// ─────────────────────────────────────────────────────────────────────────────
export default function ProfilePage() {
  const navigate  = useNavigate()
  const { logout } = useAuth()
  const toast     = useToast()

  const [profile,  setProfile]  = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [saving,   setSaving]   = useState(false)
  const [editing,  setEditing]  = useState(false)

  const [form,     setForm]     = useState({ fullName: '', phoneNumber: '', gender: '', dateOfBirth: '' })
  const [errors,   setErrors]   = useState({})
  const [touched,  setTouched]  = useState({})

  // ── Fetch profile on mount ─────────────────────────────────────────────────
  useEffect(() => {
    userService.getMyProfile()
      .then(res => {
        const data = res.data?.data
        setProfile(data)
        setForm({
          fullName:    data.fullName    || '',
          phoneNumber: data.phoneNumber || '',
          gender:      data.gender      || '',
          dateOfBirth: data.dateOfBirth || '',
        })
      })
      .catch(() => toast.error('Failed to load profile. Please refresh.'))
      .finally(() => setLoading(false))
  }, [])

  // ── Form handlers ──────────────────────────────────────────────────────────
  function set(key, value) {
    setForm(f => ({ ...f, [key]: value }))
    if (touched[key]) {
      setErrors(prev => ({ ...prev, [key]: validateField(key, value) }))
    }
  }

  function handleBlur(key) {
    setTouched(prev => ({ ...prev, [key]: true }))
    setErrors(prev => ({ ...prev, [key]: validateField(key, form[key]) }))
  }

  function startEdit() {
    setForm({
      fullName:    profile.fullName    || '',
      phoneNumber: profile.phoneNumber || '',
      gender:      profile.gender      || '',
      dateOfBirth: profile.dateOfBirth || '',
    })
    setErrors({})
    setTouched({})
    setEditing(true)
  }

  function cancelEdit() {
    setEditing(false)
    setErrors({})
    setTouched({})
  }

  async function handleSave() {
    const keys = ['fullName', 'phoneNumber', 'dateOfBirth']
    const allTouched = {}
    const allErrors  = {}
    keys.forEach(k => {
      allTouched[k] = true
      const err = validateField(k, form[k])
      if (err) allErrors[k] = err
    })
    setTouched(allTouched)
    setErrors(allErrors)

    if (Object.keys(allErrors).length) {
      toast.error('Please fix the errors before saving.')
      return
    }

    setSaving(true)
    try {
      const payload = {
        fullName:    form.fullName.trim(),
        phoneNumber: form.phoneNumber.trim(),
        gender:      form.gender || null,
        dateOfBirth: form.dateOfBirth || null,
      }
      const res     = await userService.updateMyProfile(payload)
      const updated = res.data?.data
      setProfile(updated)
      setEditing(false)
      toast.success('Profile updated successfully!')
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update profile. Please try again.'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  function handleLogout() {
    toast.info('You have been logged out. See you soon! 👋')
    logout()
    navigate('/')
  }

  // ── Loading skeleton ───────────────────────────────────────────────────────
  if (loading) {
    return (
      <>
        <Navbar />
        <SecondNavbar />
        <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner-border text-warning" style={{ width: 40, height: 40 }}></div>
        </div>
        <Footer />
      </>
    )
  }

  const initials = getInitials(profile?.fullName)

  return (
    <>
      <Navbar />
      <SecondNavbar />

      {/* Breadcrumb */}
      <div className="cr-breadcrumb">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <a onClick={() => navigate('/home')} style={{ cursor: 'pointer' }}>
                  <i className="bi bi-house me-1"></i>Home
                </a>
              </li>
              <li className="breadcrumb-item active">My Profile</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="profile-page">
        <div className="container">
          <div className="row g-4">

            {/* ── Sidebar ── */}
            <div className="col-md-3 col-lg-3">
              <div className="profile-sidebar">
                <div className="sidebar-user-header">
                  <div className="sidebar-avatar">{initials}</div>
                  <div className="sidebar-username">{profile?.fullName}</div>
                </div>
                <div className="sidebar-nav">
                  <button className="sidebar-link active">
                    <i className="bi bi-person-fill"></i> My Profile
                  </button>
                  <button className="sidebar-link" onClick={() => navigate('/my-bookings')}>
                    <i className="bi bi-ticket-perforated-fill"></i> My Bookings
                  </button>
                  <button className="sidebar-link" onClick={() => navigate('/notifications')}>
                    <i className="bi bi-bell-fill"></i> Notifications
                  </button>
                  <button className="sidebar-link" onClick={() => navigate('/contact')}>
                    <i className="bi bi-chat-dots-fill"></i> Contact
                  </button>
                  <div className="sidebar-divider"></div>
                  <button className="sidebar-link danger" onClick={handleLogout}>
                    <i className="bi bi-box-arrow-right"></i> Logout
                  </button>
                </div>
              </div>
            </div>

            {/* ── Main profile card ── */}
            <div className="col-md-9 col-lg-9">
              <div className="profile-card">

                {/* Header */}
                <div className="profile-card-header">
                  <div className="profile-big-avatar">{initials}</div>
                  <div>
                    <h4>{profile?.fullName}</h4>
                    <p><i className="bi bi-envelope me-1"></i>{profile?.email}</p>
                  </div>
                </div>

                <div className="profile-body">

                  {/* Meta info */}
                  <div className="meta-row">
                    <div className="meta-item">
                      <span className="meta-item-label"><i className="bi bi-calendar3 me-1"></i>Member Since</span>
                      <span className="meta-item-value">{formatDate(profile?.createdAt)}</span>
                    </div>
                    <div className="meta-item">
                      <span className="meta-item-label"><i className="bi bi-clock me-1"></i>Last Login</span>
                      <span className="meta-item-value">{formatDateTime(profile?.lastLogin)}</span>
                    </div>
                    {profile?.dateOfBirth && (
                      <div className="meta-item">
                        <span className="meta-item-label"><i className="bi bi-cake me-1"></i>Date of Birth</span>
                        <span className="meta-item-value">{formatDate(profile?.dateOfBirth)}</span>
                      </div>
                    )}
                  </div>

                  {/* ── VIEW MODE ── */}
                  {!editing && (
                    <>
                      <div className="section-label">Personal Information</div>
                      <div className="field-grid">
                        <div className="profile-field">
                          <span className="field-label">Full Name</span>
                          <div className="field-value">{profile?.fullName || '—'}</div>
                        </div>
                        <div className="profile-field">
                          <span className="field-label">Email Address</span>
                          <div className="field-value email-field">
                            <i className="bi bi-lock-fill me-2" style={{ fontSize: '0.75rem', color: '#9a9490' }}></i>
                            {profile?.email}
                          </div>
                        </div>
                        <div className="profile-field">
                          <span className="field-label">Mobile Number</span>
                          <div className="field-value">{profile?.phoneNumber ? `+91 ${profile.phoneNumber}` : '—'}</div>
                        </div>
                        <div className="profile-field">
                          <span className="field-label">Gender</span>
                          <div className="field-value">
                            {profile?.gender
                              ? profile.gender.charAt(0) + profile.gender.slice(1).toLowerCase()
                              : '—'}
                          </div>
                        </div>
                        <div className="profile-field">
                          <span className="field-label">Date of Birth</span>
                          <div className="field-value">{formatDate(profile?.dateOfBirth)}</div>
                        </div>
                      </div>

                      <div className="profile-actions">
                        <button className="btn-edit" onClick={startEdit}>
                          <i className="bi bi-pencil-fill"></i> Edit Profile
                        </button>
                      </div>
                    </>
                  )}

                  {/* ── EDIT MODE ── */}
                  {editing && (
                    <>
                      <div className="section-label">Edit Personal Information</div>
                      <div className="field-grid">

                        {/* Full Name */}
                        <div className="profile-field">
                          <span className="field-label">Full Name <span style={{ color: '#dc3545' }}>*</span></span>
                          <input
                            className={`profile-input${errors.fullName ? ' error' : ''}`}
                            type="text"
                            value={form.fullName}
                            onChange={e => set('fullName', e.target.value)}
                            onBlur={() => handleBlur('fullName')}
                            placeholder="Enter your full name"
                            autoComplete="name"
                          />
                          {errors.fullName && (
                            <span className="field-error">
                              <i className="bi bi-exclamation-circle-fill"></i>{errors.fullName}
                            </span>
                          )}
                        </div>

                        {/* Email — read-only */}
                        <div className="profile-field">
                          <span className="field-label">Email Address</span>
                          <div className="field-value email-field" style={{ opacity: 0.75 }}>
                            <i className="bi bi-lock-fill me-2" style={{ fontSize: '0.75rem', color: '#9a9490' }}></i>
                            {profile?.email}
                          </div>
                          <span style={{ fontSize: '0.72rem', color: '#9a9490', marginTop: 2 }}>
                            Email cannot be changed.
                          </span>
                        </div>

                        {/* Phone */}
                        <div className="profile-field">
                          <span className="field-label">Mobile Number <span style={{ color: '#dc3545' }}>*</span></span>
                          <input
                            className={`profile-input${errors.phoneNumber ? ' error' : ''}`}
                            type="tel"
                            value={form.phoneNumber}
                            onChange={e => set('phoneNumber', e.target.value.replace(/\D/g, '').slice(0, 10))}
                            onBlur={() => handleBlur('phoneNumber')}
                            placeholder="10-digit mobile number"
                            maxLength={10}
                          />
                          {errors.phoneNumber && (
                            <span className="field-error">
                              <i className="bi bi-exclamation-circle-fill"></i>{errors.phoneNumber}
                            </span>
                          )}
                        </div>

                        {/* Date of Birth */}
                        <div className="profile-field">
                          <span className="field-label">Date of Birth</span>
                          <input
                            className={`profile-input${errors.dateOfBirth ? ' error' : ''}`}
                            type="date"
                            value={form.dateOfBirth}
                            max={new Date().toISOString().split('T')[0]}
                            onChange={e => set('dateOfBirth', e.target.value)}
                            onBlur={() => handleBlur('dateOfBirth')}
                          />
                          {errors.dateOfBirth && (
                            <span className="field-error">
                              <i className="bi bi-exclamation-circle-fill"></i>{errors.dateOfBirth}
                            </span>
                          )}
                        </div>

                      </div>

                      {/* Gender */}
                      <div className="profile-field" style={{ marginBottom: 28 }}>
                        <span className="field-label">Gender</span>
                        <div className="gender-group" style={{ marginTop: 8 }}>
                          {['MALE', 'FEMALE', 'OTHERS'].map(g => (
                            <button
                              key={g}
                              type="button"
                              className={`gender-btn${form.gender === g ? ' active' : ''}`}
                              onClick={() => set('gender', g)}
                            >
                              {g.charAt(0) + g.slice(1).toLowerCase()}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="profile-actions">
                        <button className="btn-save" onClick={handleSave} disabled={saving}>
                          {saving
                            ? <><span className="spinner-border spinner-border-sm"></span> Saving…</>
                            : <><i className="bi bi-check-lg"></i> Save Changes</>
                          }
                        </button>
                        <button className="btn-cancel" onClick={cancelEdit} disabled={saving}>
                          Cancel
                        </button>
                      </div>
                    </>
                  )}

                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}