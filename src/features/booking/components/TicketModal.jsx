// features/booking/components/TicketModal.jsx
import { useSelector } from 'react-redux'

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

export default function TicketModal({ onClose }) {
  const { ticket, ticketLoading, ticketError } = useSelector(s => s.booking)

  return (
    <>
      {/* Backdrop */}
      <div
        style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 1060 }}
        onClick={onClose}
      />

      {/* Modal */}
      <div style={{
        position:       'fixed', inset: 0, zIndex: 1070,
        display:        'flex', alignItems: 'center', justifyContent: 'center',
        padding:        '16px',
      }}>
        <div style={{
          background:   '#ffffff', borderRadius: 16,
          border:       '1px solid #ddd5c8',
          boxShadow:    '0 8px 40px rgba(0,0,0,0.3)',
          width:        '100%', maxWidth: 460,
          maxHeight:    '90vh', overflowY: 'auto',
          position:     'relative',
        }}>

          {/* × close */}
          <button onClick={onClose} style={{
            position: 'absolute', top: 14, right: 16,
            background: 'transparent', border: 'none',
            fontSize: '1.4rem', lineHeight: 1,
            color: '#6b6560', cursor: 'pointer', zIndex: 2,
          }}
            onMouseOver={e => e.currentTarget.style.color = '#1a1a2e'}
            onMouseOut={e  => e.currentTarget.style.color = '#6b6560'}
          >
            &times;
          </button>

          <div style={{ padding: '28px 24px 24px' }}>

            {/* Loading */}
            {ticketLoading && (
              <div className="text-center py-5">
                <div className="spinner-border" style={{ color: '#1b2a4a' }}></div>
                <p style={{ color: '#6b6560', fontSize: '0.85rem', marginTop: 12 }}>
                  Loading your ticket…
                </p>
              </div>
            )}

            {/* Error */}
            {ticketError && !ticketLoading && (
              <div className="text-center py-4">
                <i className="bi bi-ticket-perforated-fill"
                   style={{ fontSize: '2.5rem', color: '#c8bfb5' }}></i>
                <p style={{ color: '#dc3545', marginTop: 12, fontSize: '0.88rem' }}>
                  {ticketError}
                </p>
                <p style={{ color: '#6b6560', fontSize: '0.8rem' }}>
                  Ticket is only available after payment is confirmed.
                </p>
              </div>
            )}

            {/* Ticket content */}
            {ticket && !ticketLoading && (
              <>
                {/* Header */}
                <div className="text-center mb-3">
                  <i className="bi bi-patch-check-fill"
                     style={{ fontSize: '2rem', color: '#28a745' }}></i>
                  <p style={{ color: '#6b6560', fontSize: '0.78rem', margin: '4px 0 0' }}>
                    TICKET #{ticket.ticketNumber}
                  </p>
                </div>

                {/* Dashed separator — top of ticket */}
                <div style={dashedLine} />

                {/* Movie + theatre info */}
                <div className="d-flex gap-3 mb-3 mt-3">
                  {ticket.posterUrl && (
                    <img
                      src={ticket.posterUrl}
                      alt={ticket.movieName}
                      className="ticket-poster"
                      onError={e => { e.target.style.display = 'none' }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ color: '#1a1a2e', fontWeight: 700, fontSize: '0.95rem', marginBottom: 4 }}>
                      {(ticket.movieName || '—').toUpperCase()}
                    </p>
                    {ticket.language && (
                      <span style={tagStyle}>{ticket.language}</span>
                    )}
                    <p className="ticket-meta mt-1">
                      <i className="bi bi-geo-alt me-1"></i>
                      {ticket.theatreName}
                      {ticket.cityName ? `, ${ticket.cityName}` : ''}
                    </p>
                    <p className="ticket-meta">
                      <i className="bi bi-display me-1"></i>{ticket.screenName}
                    </p>
                    <p className="ticket-meta">
                      <i className="bi bi-calendar3 me-1"></i>
                      {fmtDate(ticket.showDate)}
                      {ticket.startTime ? ` | ${fmtTime(ticket.startTime)}` : ''}
                    </p>
                  </div>
                </div>

                <hr className="ticket-divider" />

                {/* Seats */}
                <p className="ticket-small-label">
                  {(ticket.seatNumbers || []).length} SEAT{(ticket.seatNumbers || []).length !== 1 ? 'S' : ''}
                </p>
                <div className="d-flex flex-wrap gap-2 mb-2">
                  {(ticket.seatNumbers || []).map((seat, i) => (
                    <span key={i} style={{
                      background:   '#1b2a4a', color: '#ffffff',
                      borderRadius: 6, padding: '4px 10px',
                      fontSize:     '0.82rem', fontWeight: 700,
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

                <hr className="ticket-divider" />

                {/* Amount */}
                <div className="ticket-price-row">
                  <span style={{ color: '#1a1a2e', fontWeight: 700 }}>Total Paid</span>
                  <span style={{ color: '#1b2a4a', fontWeight: 800, fontSize: '1rem' }}>
                    ₹ {ticket.totalAmount}
                  </span>
                </div>

                {/* Dashed separator — bottom of ticket */}
                <div style={{ ...dashedLine, marginTop: 16 }} />

                {/* Footer info */}
                <div className="text-center mt-3">
                  <p style={{ color: '#6b6560', fontSize: '0.72rem', marginBottom: 2 }}>
                    Booked by: <strong style={{ color: '#1a1a2e' }}>{ticket.customerName}</strong>
                  </p>
                  <p style={{ color: '#9a9490', fontSize: '0.7rem', marginBottom: 0 }}>
                    CANCELLATION AVAILABLE BEFORE 30 MINS OF THE SHOW
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

const dashedLine = {
  borderTop:  '2px dashed #ddd5c8',
  margin:     '0 -24px',
}

const tagStyle = {
  background:   'rgba(27,42,74,0.08)',
  borderRadius: 4, padding: '1px 8px',
  fontSize:     '0.72rem', color: '#1b2a4a', fontWeight: 600,
}