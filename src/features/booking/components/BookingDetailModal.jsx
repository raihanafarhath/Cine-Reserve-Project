// features/booking/components/BookingDetailModal.jsx
import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { clearCancelState } from '../../../store/booking/bookingSlice'
import { cancelBookingThunk, fetchTicketThunk } from '../../../store/booking/bookingThunks'
import { useToast } from '../../../context/ToastContext'

function fmtDate(d) {
  if (!d) return '—'
  return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}
function fmtTime(t) {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}

const STATUS_CONFIG = {
  CONFIRMED: { color: '#28a745', bg: 'rgba(40,167,69,0.1)',  label: 'CONFIRMED' },
  PENDING:   { color: '#ffc107', bg: 'rgba(255,193,7,0.12)', label: 'PENDING'   },
  CANCELLED: { color: '#dc3545', bg: 'rgba(220,53,69,0.1)',  label: 'CANCELLED' },
}

export default function BookingDetailModal({ onClose }) {
  const dispatch = useDispatch()
  const toast    = useToast()

  const { detail, detailLoading, detailError, cancelLoading, cancelError, cancelSuccess,
          ticket, ticketLoading, ticketError } =
    useSelector(s => s.booking)

  // Fetch ticket automatically when detail is CONFIRMED
  useEffect(() => {
    if (detail?.status === 'CONFIRMED') {
      dispatch(fetchTicketThunk(detail.bookingId))
    }
  }, [detail?.bookingId, detail?.status])

  // Toast on cancel success / error
  useEffect(() => {
    if (cancelSuccess) {
      toast.success(cancelSuccess)
      dispatch(clearCancelState())
    }
  }, [cancelSuccess])

  useEffect(() => {
    if (cancelError) {
      toast.error(cancelError)
      dispatch(clearCancelState())
    }
  }, [cancelError])

  const cfg = detail ? (STATUS_CONFIG[detail.status] || STATUS_CONFIG.PENDING) : null

  function handleCancel() {
    if (!detail) return
    if (!window.confirm('Are you sure you want to cancel this booking? Refund will be processed in 5-7 business days.')) return
    dispatch(cancelBookingThunk(detail.bookingId))
  }

  const isCancelled = detail?.status === 'CANCELLED'

  // Hide cancel if show has already passed
  const showIsPast = (() => {
    if (!detail?.showDate) return false
    const dateStr = detail.showDate + 'T' + (detail.startTime || '00:00:00')
    return new Date(dateStr) < new Date()
  })()

  return (
    <>
      {/* Backdrop */}
      <div
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 1040 }}
        onClick={onClose}
      />

      {/* Modal */}
      <div style={{
        position:     'fixed',
        inset:        0,
        zIndex:       1050,
        display:      'flex',
        alignItems:   'center',
        justifyContent: 'center',
        padding:      '16px',
      }}>
        <div style={{
          background:   '#ffffff',
          borderRadius: 16,
          border:       '1px solid #ddd5c8',
          boxShadow:    '0 8px 40px rgba(0,0,0,0.25)',
          width:        '100%',
          maxWidth:     520,
          maxHeight:    '90vh',
          overflowY:    'auto',
          position:     'relative',
        }}>

          {/* Close × */}
          <button
            onClick={onClose}
            style={{
              position:    'absolute', top: 14, right: 16,
              background:  'transparent', border: 'none',
              fontSize:    '1.4rem', lineHeight: 1,
              color:       '#6b6560', cursor: 'pointer', zIndex: 2,
            }}
            onMouseOver={e  => e.currentTarget.style.color = '#1a1a2e'}
            onMouseOut={e   => e.currentTarget.style.color = '#6b6560'}
          >
            &times;
          </button>

          <div style={{ padding: '28px 28px 24px' }}>

            {/* Loading */}
            {detailLoading && (
              <div className="text-center py-5">
                <div className="spinner-border" style={{ color: '#1b2a4a' }}></div>
                <p style={{ color: '#6b6560', fontSize: '0.85rem', marginTop: 12 }}>
                  Loading booking details…
                </p>
              </div>
            )}

            {/* Error */}
            {detailError && !detailLoading && (
              <div style={{ textAlign: 'center', padding: '32px 0' }}>
                <i className="bi bi-exclamation-circle" style={{ fontSize: '2rem', color: '#dc3545' }}></i>
                <p style={{ color: '#dc3545', marginTop: 12 }}>{detailError}</p>
              </div>
            )}

            {/* Content */}
            {detail && !detailLoading && (
              <>
                {/* Title + status */}
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h5 style={{ color: '#1a1a2e', fontWeight: 700, marginBottom: 2 }}>
                      {(detail.movieName || '—').toUpperCase()}
                    </h5>
                    <p style={{ color: '#6b6560', fontSize: '0.8rem', margin: 0 }}>
                      Booking #{detail.bookingId}
                    </p>
                  </div>
                  <span style={{
                    fontSize:    '0.72rem', fontWeight: 700, letterSpacing: '0.5px',
                    color:       cfg.color,   background: cfg.bg,
                    border:      `1px solid ${cfg.color}`,
                    borderRadius: 20, padding: '3px 10px', whiteSpace: 'nowrap',
                    marginLeft:  12, marginTop: 4,
                  }}>
                    {cfg.label}
                  </span>
                </div>

                {/* Poster + show info */}
                <div className="d-flex gap-3 mb-3">
                  {detail.posterUrl && (
                    <img
                      src={detail.posterUrl}
                      alt={detail.movieName}
                      className="ticket-poster"
                      onError={e => { e.target.style.display = 'none' }}
                    />
                  )}
                  <div>
                    <p className="ticket-meta">
                      <i className="bi bi-geo-alt me-1"></i>
                      {detail.theatreName}{detail.cityName ? `, ${detail.cityName}` : ''}
                    </p>
                    <p className="ticket-meta">
                      <i className="bi bi-display me-1"></i>{detail.screenName}
                    </p>
                    <p className="ticket-meta">
                      <i className="bi bi-calendar3 me-1"></i>
                      {fmtDate(detail.showDate)}
                      {detail.startTime ? ` | ${fmtTime(detail.startTime)}` : ''}
                      {detail.endTime   ? ` – ${fmtTime(detail.endTime)}`   : ''}
                    </p>
                    {(detail.language || detail.genre) && (
                      <p className="ticket-meta">
                        {detail.language && <span style={tagStyle}>{detail.language}</span>}
                        {detail.genre    && <span style={{ ...tagStyle, marginLeft: 4 }}>{detail.genre}</span>}
                      </p>
                    )}
                  </div>
                </div>

                <hr className="ticket-divider" />

                {/* Seats */}
                <p className="ticket-small-label">
                  {(detail.seats || []).length} SEAT{(detail.seats || []).length !== 1 ? 'S' : ''}
                </p>
                {(detail.seats || []).map((s, i) => (
                  <div key={i} className="d-flex justify-content-between align-items-center mb-1">
                    <span style={{ color: '#1a1a2e', fontSize: '0.85rem', fontWeight: 600 }}>
                      {s.seatNumber}
                      <span style={{ ...tagStyle, marginLeft: 6, fontSize: '0.7rem' }}>
                        {s.seatType}
                      </span>
                    </span>
                    <span style={{ color: '#1b2a4a', fontSize: '0.85rem', fontWeight: 700 }}>
                      ₹ {s.price}
                    </span>
                  </div>
                ))}

                <hr className="ticket-divider" />

                {/* Pricing */}
                <div className="ticket-price-row">
                  <span style={{ color: '#6b6560', fontSize: '0.83rem' }}>Subtotal</span>
                  <span style={{ color: '#1a1a2e', fontSize: '0.83rem', fontWeight: 600 }}>
                    ₹ {(detail.seats || []).reduce((s, x) => s + x.price, 0).toFixed(2)}
                  </span>
                </div>
                <div className="ticket-price-row">
                  <span style={{ color: '#1a1a2e', fontWeight: 700, fontSize: '0.9rem' }}>Total Paid</span>
                  <span style={{ color: '#1b2a4a', fontWeight: 800, fontSize: '1rem' }}>
                    ₹ {detail.totalAmount}
                  </span>
                </div>

                <p style={{
                  textAlign:   'center', fontSize: '0.74rem',
                  color:       '#9a9490', marginTop: 12, marginBottom: 0,
                }}>
                  CANCELLATION AVAILABLE BEFORE 30 MINS OF THE SHOW
                </p>

                {/* Cancel button — only when not already cancelled */}
                {!isCancelled && !showIsPast && (
                  <div className="text-center mt-3">
                    <button
                      className="btn"
                      style={{
                        background:   'transparent',
                        border:       '1px solid #dc3545',
                        color:        '#dc3545',
                        fontWeight:   600,
                        fontSize:     '0.85rem',
                        padding:      '8px 28px',
                        borderRadius: 8,
                      }}
                      onClick={handleCancel}
                      disabled={cancelLoading}
                    >
                      {cancelLoading
                        ? <><span className="spinner-border spinner-border-sm me-2"></span>Cancelling…</>
                        : <><i className="bi bi-x-circle me-1"></i>Cancel Booking</>
                      }
                    </button>
                  </div>
                )}

                {isCancelled && (
                  <div style={{
                    marginTop:    12, textAlign: 'center',
                    background:   'rgba(220,53,69,0.06)',
                    border:       '1px solid rgba(220,53,69,0.2)',
                    borderRadius: 8, padding:   '10px',
                    color:        '#dc3545', fontSize: '0.82rem',
                  }}>
                    <i className="bi bi-info-circle me-1"></i>
                    This booking has been cancelled.
                  </div>
                )}

                {!isCancelled && showIsPast && (
                  <div style={{
                    marginTop:    12, textAlign: 'center',
                    background:   'rgba(107,101,96,0.06)',
                    border:       '1px solid rgba(107,101,96,0.2)',
                    borderRadius: 8, padding:   '10px',
                    color:        '#6b6560', fontSize: '0.82rem',
                  }}>
                    <i className="bi bi-clock-history me-1"></i>
                    This show has already taken place. Cancellation is not available.
                  </div>
                )}

                {/* ── Ticket section — CONFIRMED only ── */}
                {detail.status === 'CONFIRMED' && (
                  <>
                    <hr className="ticket-divider" style={{ marginTop: 20 }} />
                    <p style={{ color: '#1a1a2e', fontWeight: 700, fontSize: '0.88rem', marginBottom: 12 }}>
                      <i className="bi bi-ticket-perforated me-2"></i>YOUR TICKET
                    </p>

                    {ticketLoading && (
                      <div className="text-center py-3">
                        <span className="spinner-border spinner-border-sm" style={{ color: '#1b2a4a' }}></span>
                        <span style={{ color: '#6b6560', fontSize: '0.82rem', marginLeft: 8 }}>
                          Loading ticket…
                        </span>
                      </div>
                    )}

                    {ticketError && !ticketLoading && (
                      <p style={{ color: '#dc3545', fontSize: '0.82rem', textAlign: 'center' }}>
                        <i className="bi bi-exclamation-circle me-1"></i>{ticketError}
                      </p>
                    )}

                    {ticket && !ticketLoading && (
                      <>
                        {/* Ticket number */}
                        <div style={{
                          background: 'rgba(27,42,74,0.04)', border: '1px dashed #c8bfb5',
                          borderRadius: 8, padding: '10px 14px', marginBottom: 12,
                          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        }}>
                          <span style={{ color: '#6b6560', fontSize: '0.75rem', letterSpacing: '0.5px' }}>
                            TICKET NO.
                          </span>
                          <span style={{ color: '#1b2a4a', fontWeight: 800, fontSize: '0.95rem', letterSpacing: 2, fontFamily: 'monospace' }}>
                            {ticket.ticketNumber}
                          </span>
                        </div>

                        {/* Seat chips */}
                        <p className="ticket-small-label">
                          {(ticket.seatNumbers || []).length} SEAT{(ticket.seatNumbers || []).length !== 1 ? 'S' : ''}
                        </p>
                        <div className="d-flex flex-wrap gap-2 mb-3">
                          {(ticket.seatNumbers || []).map((seat, i) => (
                            <span key={i} style={{
                              background: '#1b2a4a', color: '#ffffff',
                              borderRadius: 6, padding: '4px 10px',
                              fontSize: '0.82rem', fontWeight: 700,
                            }}>
                              {seat}
                              {ticket.seatTypes?.[i] && (
                                <span style={{ fontSize: '0.68rem', opacity: 0.75, marginLeft: 4 }}>
                                  {ticket.seatTypes[i]}
                                </span>
                              )}
                            </span>
                          ))}
                        </div>

                        <p style={{ color: '#9a9490', fontSize: '0.7rem', textAlign: 'center', marginBottom: 0 }}>
                          CANCELLATION AVAILABLE BEFORE 30 MINS OF THE SHOW
                        </p>
                      </>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

const tagStyle = {
  background:   'rgba(27,42,74,0.08)',
  borderRadius: 4,
  padding:      '1px 6px',
  fontSize:     '0.75rem',
  color:        '#1b2a4a',
  fontWeight:   600,
}