import { useLocation, useNavigate } from 'react-router-dom'
import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer from '../../../components/common/Footer'
import '../../../assets/styles/bookingcss.css'

function fmtTime(t) {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}
function fmtDate(d) {
  if (!d) return ''
  return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
}

export default function BookingConfirmationPage() {
  const location = useLocation()
  const navigate = useNavigate()

  const {
    bookingId,
    movieName       = '',
    posterUrl       = '',
    language        = '',
    ageRating       = '',
    theatreName     = '',
    screenName      = '',
    showDate        = '',
    startTime       = '',
    seatNumbers     = [],
    subtotal        = 0,
    gst             = 0,
    discount        = 0,
    total           = 0,
    paymentMode     = ''
  } = location.state || {}

  const metaParts = [language, ageRating].filter(Boolean)

  return (
    <>
      <Navbar />
      <SecondNavbar showFilters={false} />

      <div className="container my-5">
        <div className="row justify-content-center">
          <div className="col-md-7">

            {/* Success banner */}
            <div className="confirmation-banner text-center mb-4">
              <div className="confirm-check">
                <i className="bi bi-check-lg"></i>
              </div>
              <h4 className="mt-3" style={{ color: '#1a1a2e' }}>
                Booking Confirmed!
              </h4>
              <p style={{ color: '#6b6560' }}>
                Your tickets have been booked successfully.
              </p>
            </div>

            {/* Ticket card */}
            <div className="ticket-box">

              <div className="d-flex gap-3 mb-3">
                {posterUrl && (
                  <img
                    src={posterUrl}
                    className="ticket-poster"
                    alt={movieName}
                    onError={e => { e.target.style.display = 'none' }}
                  />
                )}
                <div>
                  <p style={{ color: '#1a1a2e', fontWeight: 700, fontSize: '0.95rem', marginBottom: 4 }}>
                    {(movieName || '').toUpperCase()}
                  </p>
                  {metaParts.length > 0 && (
                    <p className="ticket-meta">{metaParts.join(' | ')}</p>
                  )}
                  <p className="ticket-meta">{theatreName}</p>
                  <p className="ticket-meta">
                    {fmtDate(showDate)}{startTime ? ` | ${fmtTime(startTime)}` : ''}
                  </p>
                  {screenName && <p className="ticket-meta">{screenName}</p>}
                </div>
              </div>

              <hr className="ticket-divider" />

              <p className="ticket-small-label">
                {seatNumbers.length} TICKET{seatNumbers.length !== 1 ? 'S' : ''}
              </p>
              <p className="ticket-seats">{seatNumbers.join(', ')}</p>

              <hr className="ticket-divider" />

              <div className="ticket-price-row">
                <span>Ticket Price</span>
                <span>₹ {subtotal}</span>
              </div>
              <div className="ticket-price-row">
                <span>GST (18%)</span>
                <span>₹ {gst}</span>
              </div>
              {discount > 0 && (
                <div className="ticket-price-row" style={{ color: '#28a745' }}>
                  <span>Discount</span>
                  <span>− ₹ {discount}</span>
                </div>
              )}
              <div className="ticket-price-row">
                <span style={{ fontWeight: 700, color: '#1a1a2e' }}>Total Paid</span>
                <span style={{ fontWeight: 800, color: '#1b2a4a', fontSize: '0.95rem' }}>
                  ₹ {total}
                </span>
              </div>

              <p className="ticket-cancel-note mt-3">
                CANCELLATION AVAILABLE BEFORE 30 MINS OF THE SHOW
              </p>

              <hr className="ticket-divider" />

              <div style={{ textAlign: 'center', fontSize: '0.78rem', color: '#6b6560' }}>
                Booking ID:{' '}
                <strong style={{ color: '#1b2a4a' }}>#{bookingId}</strong>
                {paymentMode && (
                  <span style={{ marginLeft: 12 }}>
                    · Paid via {paymentMode}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="d-flex gap-2 mt-3 flex-wrap">
                <button
                  className="btn btn-warning flex-fill"
                  onClick={() => navigate('/my-bookings')}
                >
                  <i className="bi bi-ticket-perforated me-1"></i>My Bookings
                </button>
                <button
                  className="btn btn-outline-warning flex-fill"
                  onClick={() => navigate('/home')}
                >
                  <i className="bi bi-house me-1"></i>Home
                </button>
              </div>

            </div>
          </div>
        </div>
      </div>

      <Footer />
    </>
  )
}