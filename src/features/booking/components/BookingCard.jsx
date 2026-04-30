// features/booking/components/BookingCard.jsx

const STATUS_CONFIG = {
  CONFIRMED: { color: '#28a745', bg: 'rgba(40,167,69,0.1)',  label: 'CONFIRMED' },
  PENDING:   { color: '#ffc107', bg: 'rgba(255,193,7,0.1)',  label: 'PENDING'   },
  CANCELLED: { color: '#dc3545', bg: 'rgba(220,53,69,0.1)',  label: 'CANCELLED' },
}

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

export default function BookingCard({ booking, onViewDetails, onViewTicket }) {
  const cfg         = STATUS_CONFIG[booking.status] || STATUS_CONFIG.PENDING
  const isConfirmed = booking.status === 'CONFIRMED'
  const isCancelled = booking.status === 'CANCELLED'

  return (
    <div className="simple-booking-card" style={{
      height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
    }}>

      {/* Header */}
      <div className="d-flex justify-content-between align-items-start mb-2">
        <h6 className="booking-card-title mb-0" style={{ flex: 1, marginRight: 8 }}>
          {(booking.movieName || '—').toUpperCase()}
        </h6>
        <span style={{
          fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.5px',
          color: cfg.color, background: cfg.bg,
          border: `1px solid ${cfg.color}`,
          borderRadius: 20, padding: '2px 8px', whiteSpace: 'nowrap',
        }}>
          {cfg.label}
        </span>
      </div>

      {/* Meta */}
      <p className="booking-card-theatre">{booking.theatreName || '—'}</p>
      {booking.screenName && (
        <p className="booking-card-theatre" style={{ marginBottom: 4 }}>
          {booking.screenName}
        </p>
      )}
      <p className="booking-card-date">
        {fmtDate(booking.showDate)}
        {booking.showTime ? `, ${fmtTime(booking.showTime)}` : ''}
      </p>

      <p style={{ color: '#1b2a4a', fontSize: '0.8rem', margin: '6px 0 2px', fontWeight: 600 }}>
        <i className="bi bi-ticket-perforated me-1"></i>
        {booking.seatCount} Seat{booking.seatCount !== 1 ? 's' : ''}
      </p>
      <p style={{ color: '#6b6560', fontSize: '0.78rem', marginBottom: 12 }}>
        Total Paid: <strong style={{ color: '#1a1a2e' }}>₹ {booking.totalAmount}</strong>
      </p>

      {/* ── Buttons ── */}
      {isCancelled && (
        // Cancelled — single centered button
        <div className="text-center">
          <button
            className="btn btn-warning btn-sm px-4"
            onClick={() => onViewDetails(booking.bookingId)}
          >
            <i className="bi bi-eye me-1"></i>View Details
          </button>
        </div>
      )}

      {!isCancelled && isConfirmed && (
        // Confirmed — two equal navy buttons
        <div className="d-flex gap-2">
          <button
            className="btn btn-warning btn-sm flex-fill"
            onClick={() => onViewDetails(booking.bookingId)}
          >
            <i className="bi bi-eye me-1"></i>Details
          </button>
          <button
            className="btn btn-warning btn-sm flex-fill"
            onClick={() => onViewTicket(booking.bookingId)}
          >
            <i className="bi bi-ticket-perforated me-1"></i>Ticket
          </button>
        </div>
      )}

      {!isCancelled && !isConfirmed && (
        // Pending — single full-width button
        <button
          className="btn btn-warning btn-sm w-100"
          onClick={() => onViewDetails(booking.bookingId)}
        >
          <i className="bi bi-eye me-1"></i>View Details
        </button>
      )}

    </div>
  )
}   