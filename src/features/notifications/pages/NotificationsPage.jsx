import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer from '../../../components/common/Footer'
import notificationService from '../../../services/notificationService'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function timeAgo(dateStr) {
  if (!dateStr) return ''
  const diff  = Date.now() - new Date(dateStr).getTime()
  const mins  = Math.floor(diff / 60000)
  const hours = Math.floor(diff / 3600000)
  const days  = Math.floor(diff / 86400000)
  if (mins  <  1) return 'just now'
  if (mins  < 60) return `${mins} min ago`
  if (hours < 24) return `${hours}h ago`
  if (days  <  7) return `${days} days ago`
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
}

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

function typeLabel(type) {
  const map = {
    BOOKING_CONFIRMED: 'Booking Confirmed',
    BOOKING_CANCELLED: 'Booking Cancelled',
    SHOW_CANCELLED:    'Show Cancelled',
    PAYMENT_SUCCESS:   'Payment Success',
    PAYMENT_FAILED:    'Payment Failed',
    GENERAL:           'General'
  }
  return map[type] || type
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function NotificationsPage() {
  const navigate = useNavigate()

  const [notifications, setNotifications] = useState([])
  const [loading,       setLoading]       = useState(true)
  const [markingAll,    setMarkingAll]    = useState(false)

  useEffect(() => {
    notificationService
      .getMyNotifications()
      .then(res => setNotifications(res.data?.data || []))
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false))
  }, [])

  const unread = notifications.filter(n => !n.isRead && !n.read).length

  async function handleMarkAll() {
    setMarkingAll(true)
    try {
      await notificationService.markAllAsRead()
      setNotifications(prev => prev.map(n => ({ ...n, isRead: true, read: true })))
    } catch { /* silent */ }
    finally { setMarkingAll(false) }
  }

  async function handleMarkOne(id) {
    try {
      await notificationService.markOneAsRead(id)
      setNotifications(prev =>
        prev.map(n => n.notificationId === id ? { ...n, isRead: true, read: true } : n)
      )
    } catch { /* silent */ }
  }

  return (
    <>
      <Navbar />
      <SecondNavbar showFilters={false} />

      <div className="container my-5" style={{ maxWidth: 720 }}>

        {/* Page header */}
        <div style={{
          display:        'flex',
          alignItems:     'center',
          justifyContent: 'space-between',
          marginBottom:   24
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              onClick={() => navigate(-1)}
              style={{
                background:   'none',
                border:       'none',
                color:        '#1b2a4a',
                fontSize:     '1.1rem',
                cursor:       'pointer',
                padding:      0
              }}
            >
              <i className="bi bi-arrow-left"></i>
            </button>
            <h4 style={{ color: '#1a1a2e', fontWeight: 700, margin: 0 }}>
              Notifications
            </h4>
            {unread > 0 && (
              <span style={{
                background:   '#1b2a4a',
                color:        '#fff',
                borderRadius: 20,
                padding:      '2px 10px',
                fontSize:     '0.75rem',
                fontWeight:   700
              }}>
                {unread} unread
              </span>
            )}
          </div>

          {unread > 0 && (
            <button
              className="btn btn-outline-warning btn-sm"
              onClick={handleMarkAll}
              disabled={markingAll}
            >
              {markingAll
                ? <span className="spinner-border spinner-border-sm me-1"></span>
                : <i className="bi bi-check2-all me-1"></i>
              }
              Mark all read
            </button>
          )}
        </div>

        {/* States */}
        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border" style={{ color: '#1b2a4a' }} role="status"></div>
          </div>

        ) : notifications.length === 0 ? (
          <div className="text-center py-5" style={{ color: '#9a9490' }}>
            <i className="bi bi-bell-slash"
               style={{ fontSize: '3rem', display: 'block', marginBottom: 14, opacity: 0.4 }}
            ></i>
            <p style={{ fontSize: '1rem', fontWeight: 500 }}>No notifications</p>
            <p style={{ fontSize: '0.87rem', opacity: 0.8 }}>You're all caught up!</p>
          </div>

        ) : (
          <div style={{
            background:   '#ffffff',
            borderRadius: 14,
            border:       '1px solid rgba(27,42,74,0.12)',
            overflow:     'hidden'
          }}>
            {notifications.map((n, idx) => {
              const isRead = n.isRead || n.read
              return (
                <div
                  key={n.notificationId}
                  onClick={() => !isRead && handleMarkOne(n.notificationId)}
                  style={{
                    display:      'flex',
                    gap:          14,
                    padding:      '16px 20px',
                    background:   isRead ? '#ffffff' : 'rgba(27,42,74,0.03)',
                    borderBottom: idx < notifications.length - 1
                      ? '1px solid rgba(27,42,74,0.07)' : 'none',
                    cursor:       isRead ? 'default' : 'pointer',
                    transition:   'background 0.15s'
                  }}
                  onMouseEnter={e => {
                    if (!isRead) e.currentTarget.style.background = 'rgba(27,42,74,0.06)'
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = isRead ? '#ffffff' : 'rgba(27,42,74,0.03)'
                  }}
                >
                  {/* Icon circle */}
                  <div style={{
                    width:          44,
                    height:         44,
                    borderRadius:   '50%',
                    background:     `${typeColor(n.notificationType)}15`,
                    border:         `1px solid ${typeColor(n.notificationType)}30`,
                    display:        'flex',
                    alignItems:     'center',
                    justifyContent: 'center',
                    flexShrink:     0
                  }}>
                    <i
                      className={`bi ${typeIcon(n.notificationType)}`}
                      style={{ color: typeColor(n.notificationType), fontSize: '1rem' }}
                    ></i>
                  </div>

                  {/* Content */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      display:        'flex',
                      alignItems:     'flex-start',
                      justifyContent: 'space-between',
                      gap:            8
                    }}>
                      <div>
                        <span style={{
                          fontSize:   '0.72rem',
                          fontWeight: 600,
                          color:      typeColor(n.notificationType),
                          textTransform: 'uppercase',
                          letterSpacing: '0.5px'
                        }}>
                          {typeLabel(n.notificationType)}
                        </span>
                        <p style={{
                          margin:     '3px 0 4px',
                          fontSize:   '0.9rem',
                          color:      isRead ? '#6b6560' : '#1a1a2e',
                          fontWeight: isRead ? 400 : 600,
                          lineHeight: 1.45
                        }}>
                          {n.message}
                        </p>
                        <span style={{ fontSize: '0.76rem', color: '#9a9490' }}>
                          {timeAgo(n.sentAt || n.createdAt)}
                        </span>
                      </div>

                      {/* Unread dot */}
                      {!isRead && (
                        <div style={{
                          width:        9,
                          height:       9,
                          borderRadius: '50%',
                          background:   '#1b2a4a',
                          flexShrink:   0,
                          marginTop:    6
                        }} />
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}

      </div>

      <Footer />
    </>
  )
}