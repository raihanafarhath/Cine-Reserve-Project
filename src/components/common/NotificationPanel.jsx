import { useEffect, useRef, useState } from 'react'
import notificationService from '../../services/notificationService'

// ─── Helpers ──────────────────────────────────────────────────────────────────

// "2026-04-18T10:30:00" → "2 days ago" / "just now" / "18 Apr"
function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days  = Math.floor(diff / 86400000)
  if (mins  <  1) return 'just now'
  if (mins  < 60) return `${mins}m ago`
  if (hours < 24) return `${hours}h ago`
  if (days  <  7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

// Icon per notification type
function typeIcon(type) {
  const map = {
    BOOKING_CONFIRMED: 'bi-check-circle-fill',
    BOOKING_CANCELLED: 'bi-x-circle-fill',
    SHOW_CANCELLED:    'bi-calendar-x-fill',
    PAYMENT_SUCCESS:   'bi-credit-card-fill',
    PAYMENT_FAILED:    'bi-exclamation-circle-fill',
    GENERAL:           'bi-bell-fill'
  }
  return map[type] || 'bi-bell-fill'
}

function typeColor(type) {
  const map = {
    BOOKING_CONFIRMED: '#28a745',
    BOOKING_CANCELLED: '#dc3545',
    SHOW_CANCELLED:    '#dc3545',
    PAYMENT_SUCCESS:   '#1b2a4a',
    PAYMENT_FAILED:    '#dc3545',
    GENERAL:           '#6b6560'
  }
  return map[type] || '#6b6560'
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function NotificationPanel({ isOpen, onClose, onCountChange }) {
  const [notifications, setNotifications] = useState([])
  const [loading,       setLoading]       = useState(false)
  const panelRef = useRef(null)

  // Fetch when panel opens
  useEffect(() => {
    if (!isOpen) return
    setLoading(true)
    notificationService
      .getMyNotifications()
      .then(res => setNotifications(res.data?.data || []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false))
  }, [isOpen])

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return
    function handler(e) {
      if (panelRef.current && !panelRef.current.contains(e.target)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [isOpen, onClose])

  const unread = notifications.filter(n => !n.read).length

  async function handleMarkAll() {
    try {
      await notificationService.markAllAsRead()
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true, read: true })))
      onCountChange?.(0)
    } catch { /* silent */ }
  }

  async function handleMarkOne(id) {
    try {
      await notificationService.markOneAsRead(id)
      setNotifications(prev =>
        prev.map(n => n.notificationId === id ? { ...n, isRead: true, read: true } : n)
      )
      onCountChange?.(Math.max(0, unread - 1))
    } catch { /* silent */ }
  }

  if (!isOpen) return null

  return (
    <div
      ref={panelRef}
      style={{
        position:     'absolute',
        top:          'calc(100% + 10px)',
        right:        0,
        width:        360,
        maxHeight:    480,
        background:   '#ffffff',
        borderRadius: 14,
        boxShadow:    '0 8px 40px rgba(27,42,74,0.22)',
        border:       '1px solid rgba(27,42,74,0.12)',
        display:      'flex',
        flexDirection:'column',
        overflow:     'hidden',
        zIndex:       2000
      }}
    >
      {/* Header */}
      <div style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        padding:        '14px 18px 12px',
        borderBottom:   '1px solid rgba(27,42,74,0.1)',
        flexShrink:     0
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontWeight: 700, color: '#1b2a4a', fontSize: '0.95rem' }}>
            Notifications
          </span>
          {unread > 0 && (
            <span style={{
              background:   '#1b2a4a',
              color:        '#fff',
              borderRadius: 20,
              padding:      '1px 8px',
              fontSize:     '0.72rem',
              fontWeight:   700
            }}>
              {unread}
            </span>
          )}
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {unread > 0 && (
            <button
              onClick={handleMarkAll}
              style={{
                background:  'none',
                border:      'none',
                color:       '#1b2a4a',
                fontSize:    '0.75rem',
                fontWeight:  600,
                cursor:      'pointer',
                padding:     0,
                textDecoration: 'underline'
              }}
            >
              Mark all read
            </button>
          )}
          <button
            onClick={onClose}
            style={{ background: 'none', border: 'none', color: '#6b6560', cursor: 'pointer', fontSize: '1rem' }}
          >
            <i className="bi bi-x-lg"></i>
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ overflowY: 'auto', flex: 1 }}>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '32px 0' }}>
            <div className="spinner-border spinner-border-sm" style={{ color: '#1b2a4a' }}></div>
          </div>

        ) : notifications.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '40px 20px',
            color: '#9a9490', fontSize: '0.87rem'
          }}>
            <i className="bi bi-bell-slash"
               style={{ fontSize: '2rem', display: 'block', marginBottom: 10, opacity: 0.4 }}
            ></i>
            No notifications yet
          </div>

        ) : (
          notifications.map(n => {
            const isRead = n.isRead || n.read
            return (
              <div
                key={n.notificationId}
                onClick={() => !isRead && handleMarkOne(n.notificationId)}
                style={{
                  display:    'flex',
                  gap:        12,
                  padding:    '13px 18px',
                  borderBottom: '1px solid rgba(27,42,74,0.06)',
                  cursor:     isRead ? 'default' : 'pointer',
                  background: isRead ? '#ffffff' : 'rgba(27,42,74,0.03)',
                  transition: 'background 0.15s'
                }}
                onMouseEnter={e => {
                  if (!isRead) e.currentTarget.style.background = 'rgba(27,42,74,0.06)'
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = isRead ? '#ffffff' : 'rgba(27,42,74,0.03)'
                }}
              >
                {/* Type icon */}
                <div style={{
                  width:          36,
                  height:         36,
                  borderRadius:   '50%',
                  background:     `${typeColor(n.notificationType)}18`,
                  display:        'flex',
                  alignItems:     'center',
                  justifyContent: 'center',
                  flexShrink:     0,
                  marginTop:      2
                }}>
                  <i
                    className={`bi ${typeIcon(n.notificationType)}`}
                    style={{ color: typeColor(n.notificationType), fontSize: '0.9rem' }}
                  ></i>
                </div>

                {/* Text */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{
                    margin:     '0 0 3px',
                    fontSize:   '0.84rem',
                    color:      isRead ? '#6b6560' : '#1a1a2e',
                    fontWeight: isRead ? 400 : 600,
                    lineHeight: 1.4
                  }}>
                    {n.message}
                  </p>
                  <span style={{ fontSize: '0.73rem', color: '#9a9490' }}>
                    {timeAgo(n.sentAt || n.createdAt)}
                  </span>
                </div>

                {/* Unread dot */}
                {!isRead && (
                  <div style={{
                    width:        8,
                    height:       8,
                    borderRadius: '50%',
                    background:   '#1b2a4a',
                    flexShrink:   0,
                    marginTop:    6
                  }} />
                )}
              </div>
            )
          })
        )}
      </div>

    </div>
  )
}