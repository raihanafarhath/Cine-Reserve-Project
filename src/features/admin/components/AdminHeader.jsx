import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'

const SEARCH_TYPES = [
  { label: 'Movies',   path: '/admin/movies' },
  { label: 'Theatres', path: '/admin/theatres' },
  { label: 'Users',    path: '/admin/users' },
  { label: 'Shows',    path: '/admin/shows' },
]

export default function AdminHeader({ onMenuToggle }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const [ddOpen,      setDdOpen]      = useState(false)
  const [searchType,  setSearchType]  = useState('Movies')
  const [searchQuery, setSearchQuery] = useState('')
  const ddRef = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (ddRef.current && !ddRef.current.contains(e.target)) {
        setDdOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  function handleSearch(e) {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const match = SEARCH_TYPES.find(t => t.label === searchType)
      if (match) navigate(`${match.path}?q=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  function handleLogout() {
    logout()
    navigate('/')
  }

  const displayName = user?.fullName || user?.name || 'Admin'
  const initials = displayName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <header className="adm-header">
      <button
        className="h-icon-btn"
        onClick={onMenuToggle}
        style={{ display: 'none' }}
        id="sb-toggle"
      >
        <i className="bi bi-list"></i>
      </button>

      <div className="h-search">
        <select
          value={searchType}
          onChange={e => setSearchType(e.target.value)}
        >
          {SEARCH_TYPES.map(t => (
            <option key={t.label}>{t.label}</option>
          ))}
        </select>
        <input
          type="text"
          placeholder={`Search ${searchType.toLowerCase()}…`}
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onKeyDown={handleSearch}
        />
        <button
          style={{
            background: 'transparent', border: 'none',
            color: '#7a8fb5', padding: '0 10px', cursor: 'pointer',
          }}
          onClick={() => {
            if (searchQuery.trim()) {
              const match = SEARCH_TYPES.find(t => t.label === searchType)
              if (match) navigate(`${match.path}?q=${encodeURIComponent(searchQuery.trim())}`)
            }
          }}
        >
          <i className="bi bi-search"></i>
        </button>
      </div>

      <div className="h-btns">
        <div className="h-icon-btn" title="Notifications">
          <i className="bi bi-bell-fill"></i>
          <span className="notif-dot"></span>
        </div>

        <button className="h-btn" style={{ gap: 7 }}>
          <i className="bi bi-shield-check"></i>
          {/* ✅ use displayName */}
          <span>{displayName}</span>
        </button>

        <div className="h-dd" ref={ddRef}>
          <div
            className="h-avatar"
            onClick={() => setDdOpen(o => !o)}
            title="Account menu"
          >
            {initials}
          </div>
          <div className={`h-dd-menu${ddOpen ? ' show' : ''}`}>
            <div className="h-dd-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
              {/* ✅ use displayName */}
              <span style={{ fontWeight: 700, fontSize: '.84rem' }}>{displayName}</span>
              <span style={{ fontSize: '.72rem', color: '#888' }}>{user?.email || ''}</span>
            </div>
            <div className="h-dd-divider"></div>
            <div className="h-dd-item danger" onClick={handleLogout}>
              <i className="bi bi-box-arrow-left"></i> Logout
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}