import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useCity } from '../../context/CityContext'
import { useToast } from '../../context/ToastContext'
import CityPicker from './CityPicker'
import NotificationPanel from './NotificationPanel'
import searchService from '../../services/searchService'
import notificationService from '../../services/notificationService'

export default function Navbar({ onLoginClick, onSignupClick }) {
  const { user, logout } = useAuth()
  const { selectedCity }  = useCity()
  const navigate          = useNavigate()
  const toast             = useToast()

  // ── Search state ──────────────────────────────────────────────────────────
  const [search,    setSearch]    = useState('')
  const [results,   setResults]   = useState([])
  const [showRes,   setShowRes]   = useState(false)
  const [searching, setSearching] = useState(false)
  const searchRef = useRef(null)
  const timerRef  = useRef(null)

  // ── Notification state ────────────────────────────────────────────────────
  const [notifOpen,   setNotifOpen]   = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const notifBtnRef = useRef(null)

  // ── Profile dropdown state ────────────────────────────────────────────────
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef    = useRef(null)

  // ── City picker ───────────────────────────────────────────────────────────
  const [cityOpen, setCityOpen] = useState(false)

  // ── Fetch unread count ────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) { setUnreadCount(0); return }
    notificationService
      .getUnreadCount()
      .then(res => setUnreadCount(res.data?.data?.unreadCount ?? 0))
      .catch(() => setUnreadCount(0))
  }, [user])

  // ── Close profile dropdown on outside click ───────────────────────────────
  useEffect(() => {
    function handler(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // ── Close search on outside click ────────────────────────────────────────
  useEffect(() => {
    function handler(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setShowRes(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // ── Search ────────────────────────────────────────────────────────────────
  function handleSearchInput(e) {
    const q = e.target.value
    setSearch(q)
    clearTimeout(timerRef.current)
    if (!q.trim()) { setShowRes(false); setResults([]); return }
    timerRef.current = setTimeout(async () => {
      setSearching(true)
      try {
        const cityId = selectedCity?.cityId
        const res    = await searchService.search(q, cityId)
        const data   = res.data?.data
        const movies   = (data?.movies   || []).map(m => ({ ...m, _type: 'movie',   _id: m.movieId   }))
        const theatres = (data?.theatres || []).map(t => ({ ...t, _type: 'theatre', _id: t.theatreId }))
        setResults([...movies, ...theatres])
        setShowRes(true)
      } catch {
        setResults([])
        setShowRes(false)
      } finally {
        setSearching(false)
      }
    }, 300)
  }

  function handleResultClick(item) {
    setShowRes(false); setSearch('')
    if (!user) { onLoginClick?.(); return }
    if (item._type === 'movie') navigate(`/movies/${item._id}`)
    else                         navigate(`/theatres/${item._id}/shows`)
  }

  function handleSearchKeyDown(e) {
    if (e.key === 'Escape') { setShowRes(false); setSearch('') }
  }

  // ── Logout ────────────────────────────────────────────────────────────────
  function handleLogout() {
    setProfileOpen(false)
    toast.info('You have been logged out. See you soon! 👋')
    logout()
    navigate('/')
  }

  // ── Navigate and close dropdown ───────────────────────────────────────────
  function goTo(path) {
    setProfileOpen(false)
    navigate(path)
  }

  const handleCountChange = useCallback(n => setUnreadCount(n), [])

  // ── Helpers ───────────────────────────────────────────────────────────────
  const initials = (user?.fullName || user?.email || '?')
    .trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase()

  const displayName = user?.fullName?.split(' ')[0] || user?.email?.split('@')[0]

  return (
    <>
      <style>{`
        .cr-profile-btn {
          width: 36px; height: 36px; border-radius: 50%;
          background: #ffffff; color: #1b2a4a;
          border: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.85rem; font-weight: 800; letter-spacing: 0;
          transition: transform 0.15s, box-shadow 0.15s;
          flex-shrink: 0; user-select: none;
        }
        .cr-profile-btn:hover      { transform: scale(1.08); box-shadow: 0 4px 14px rgba(255,193,7,0.45); }
        .cr-profile-btn.open       { box-shadow: 0 0 0 3px rgba(255,193,7,0.4); }

        .cr-profile-dropdown {
          position: absolute;
          top: calc(100% + 10px);
          right: 0;
          width: 228px;
          background: #ffffff;
          border: 1px solid #e0d9d0;
          border-radius: 14px;
          box-shadow: 0 16px 48px rgba(27,42,74,0.18), 0 2px 8px rgba(0,0,0,0.06);
          z-index: 1060;
          overflow: hidden;
          animation: crDropIn 0.18s cubic-bezier(0.34,1.56,0.64,1);
          transform-origin: top right;
        }
        @keyframes crDropIn {
          from { opacity: 0; transform: scale(0.9) translateY(-8px); }
          to   { opacity: 1; transform: scale(1)   translateY(0); }
        }

        .cr-pd-header {
          background: #1b2a4a;
          padding: 16px;
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .cr-pd-avatar {
          width: 42px; height: 42px; border-radius: 50%;
          background: #ffc107;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.95rem; font-weight: 800; color: #1b2a4a;
          flex-shrink: 0;
          border: 2px solid rgba(255,255,255,0.2);
        }
        .cr-pd-name  { color: #ffffff; font-weight: 700; font-size: 0.88rem; line-height: 1.3; }
        .cr-pd-email {
          color: #8899bb; font-size: 0.7rem; margin-top: 2px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          max-width: 140px;
        }

        .cr-pd-menu { padding: 6px 0 4px; }
        .cr-pd-item {
          display: flex; align-items: center; gap: 10px;
          padding: 11px 16px;
          color: #2a2a3a; font-size: 0.875rem; font-weight: 500;
          cursor: pointer; transition: background 0.12s;
          border: none; background: none; width: 100%; text-align: left;
        }
        .cr-pd-item:hover { background: #f7f3ee; color: #1b2a4a; }
        .cr-pd-item i     { font-size: 0.88rem; width: 18px; color: #6b7a99; flex-shrink: 0; }
        .cr-pd-item:hover i { color: #1b2a4a; }

        .cr-pd-divider  { border-top: 1px solid #e8e2db; margin: 4px 0; }

        .cr-pd-item.cr-logout       { color: #dc3545; }
        .cr-pd-item.cr-logout i     { color: #dc3545; }
        .cr-pd-item.cr-logout:hover { background: #fff5f5; color: #b02a37; }
        .cr-pd-item.cr-logout:hover i { color: #b02a37; }

        .cr-notif-badge {
          margin-left: auto;
          background: #c0392b; color: #fff;
          border-radius: 10px; padding: 1px 7px;
          font-size: 0.68rem; font-weight: 700;
        }
      `}</style>

      <nav className="navbar navbar-expand-lg custom-navbar sticky-top">
        <div className="container-fluid px-3">

          {/* ── Logo ── */}
          <a
            className="navbar-brand p-0 m-0 d-flex align-items-center gap-2"
            onClick={() => navigate(user ? '/home' : '/')}
            style={{ cursor: 'pointer', textDecoration: 'none' }}
          >
            <img
              src="https://res.cloudinary.com/dbesqb2nu/image/upload/q_auto/f_auto/v1776238234/logo_oqwvnu.png"
              height="45" alt="CineReserve"
            />
            <span className="brand-title">CINE RESERVE</span>
          </a>

          <div className="d-flex align-items-center ms-auto gap-2">

            {/* ── Search ── */}
            <div className="me-1 position-relative" ref={searchRef}>
              <div className="input-group align-items-center">
                <span className="search-type-label d-flex align-items-center px-2"
                  style={{ color: '#ffffff', height: '100%' }}>
                  Movies
                </span>
                <input
                  type="text" className="form-control search-input"
                  placeholder="Search movies or theatres…"
                  value={search} onChange={handleSearchInput}
                  onKeyDown={handleSearchKeyDown} autoComplete="off"
                />
                {searching && (
                  <span style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', zIndex: 5 }}>
                    <div className="spinner-border spinner-border-sm"
                      style={{ color: '#7a8fb5', width: 14, height: 14, borderWidth: 2 }}></div>
                  </span>
                )}
              </div>

              {showRes && (
                <div id="searchResults" style={{ display: 'block' }}>
                  {results.length === 0 ? (
                    <div className="search-result-item no-result">
                      <i className="bi bi-search me-2" style={{ opacity: 0.5 }}></i>No results found
                    </div>
                  ) : (
                    <>
                      {results.some(r => r._type === 'movie') && (
                        <div style={{ padding: '6px 14px 2px', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#7a8fb5' }}>Movies</div>
                      )}
                      {results.filter(r => r._type === 'movie').map((item, i) => (
                        <div key={`m-${i}`} className="search-result-item" onClick={() => handleResultClick(item)}>
                          {item.posterUrl
                            ? <img src={item.posterUrl} alt="" onError={e => { e.target.style.display = 'none' }}
                                style={{ width: 28, height: 36, objectFit: 'cover', borderRadius: 3, flexShrink: 0 }} />
                            : <i className="bi bi-film text-warning" style={{ fontSize: '0.9rem' }}></i>
                          }
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <strong style={{ fontSize: '0.85rem' }}>{item.movieName}</strong>
                            <div style={{ fontSize: '0.72rem', color: '#8899bb', marginTop: 1 }}>
                              {[item.genre, item.language].filter(Boolean).join(' · ')}
                            </div>
                          </div>
                        </div>
                      ))}
                      {results.some(r => r._type === 'theatre') && (
                        <div style={{ padding: '8px 14px 2px', fontSize: '0.68rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase', color: '#7a8fb5', borderTop: results.some(r => r._type === 'movie') ? '1px solid rgba(255,255,255,0.08)' : 'none' }}>Theatres</div>
                      )}
                      {results.filter(r => r._type === 'theatre').map((item, i) => (
                        <div key={`t-${i}`} className="search-result-item" onClick={() => handleResultClick(item)}>
                          <i className="bi bi-camera-reels text-warning" style={{ fontSize: '0.9rem', flexShrink: 0 }}></i>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <strong style={{ fontSize: '0.85rem' }}>{item.theatreName}</strong>
                            <div style={{ fontSize: '0.72rem', color: '#8899bb', marginTop: 1 }}>
                              {[item.area, item.cityName].filter(Boolean).join(', ')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>

            {/* ── City picker ── */}
            <button className="btn btn-outline-warning btn-sm me-1" onClick={() => setCityOpen(true)}>
              <i className="bi bi-geo-alt me-1"></i>
              {selectedCity ? selectedCity.cityName : 'Select City'}
            </button>

            {/* ── Guest ── */}
            {!user ? (
              <>
                <button className="btn btn-warning btn-sm me-1" onClick={onLoginClick}>Login</button>
                <button className="btn btn-outline-warning btn-sm" onClick={onSignupClick}>Signup</button>
              </>
            ) : (
              <>
                {/* Notification bell */}
                <div className="position-relative" ref={notifBtnRef}>
                  <button className="btn btn-outline-warning btn-sm me-1 position-relative"
                    onClick={() => setNotifOpen(o => !o)} aria-label="Notifications">
                    <i className="bi bi-bell-fill"></i>
                    {unreadCount > 0 && (
                      <span style={{
                        position: 'absolute', top: 3, right: 3,
                        width: 8, height: 8, background: '#c0392b',
                        borderRadius: '50%', border: '1.5px solid #1b2a4a', display: 'block'
                      }}></span>
                    )}
                  </button>
                  <NotificationPanel
                    isOpen={notifOpen}
                    onClose={() => setNotifOpen(false)}
                    onCountChange={handleCountChange}
                  />
                </div>

                {/* Username */}
                <span className="username-display me-1" style={{ color: '#ffffff', fontWeight: 600 }}>
                  {displayName}
                </span>

                {/* ── Profile button + dropdown ── */}
                <div className="position-relative" ref={profileRef}>
                  <button
                    className={`cr-profile-btn${profileOpen ? ' open' : ''}`}
                    onClick={() => setProfileOpen(o => !o)}
                    aria-label="Open profile menu"
                  >
                    {initials}
                  </button>

                  {profileOpen && (
                    <div className="cr-profile-dropdown">
                      {/* User info header */}
                      <div className="cr-pd-header">
                        <div className="cr-pd-avatar">{initials}</div>
                        <div style={{ minWidth: 0 }}>
                          <div className="cr-pd-name">{user?.fullName || displayName}</div>
                          <div className="cr-pd-email">{user?.email}</div>
                        </div>
                      </div>

                      {/* Menu */}
                      <div className="cr-pd-menu">
                        <button className="cr-pd-item" onClick={() => goTo('/profile')}>
                          <i className="bi bi-person-fill"></i>
                          My Profile
                        </button>
                        <button className="cr-pd-item" onClick={() => goTo('/my-bookings')}>
                          <i className="bi bi-ticket-perforated-fill"></i>
                          My Bookings
                        </button>
                        <button className="cr-pd-item" onClick={() => goTo('/notifications')}>
                          <i className="bi bi-bell-fill"></i>
                          Notifications
                          {unreadCount > 0 && (
                            <span className="cr-notif-badge">{unreadCount}</span>
                          )}
                        </button>
                        <div className="cr-pd-divider" />
                        <button className="cr-pd-item cr-logout" onClick={handleLogout}>
                          <i className="bi bi-box-arrow-right"></i>
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>

              </>
            )}

          </div>
        </div>
      </nav>

      <CityPicker isOpen={cityOpen} onClose={() => setCityOpen(false)} />
    </>
  )
}