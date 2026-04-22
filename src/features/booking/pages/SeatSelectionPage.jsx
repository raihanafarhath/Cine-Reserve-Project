import { useEffect, useState, useMemo, useCallback } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer from '../../../components/common/Footer'
import SeatGrid from '../components/SeatGrid'
import SeatSummaryPanel from '../components/SeatSummaryPanel'
import SeatMovieDetail from '../components/SeatMovieDetail'
import seatService from '../../../services/seatService'
import '../../../assets/styles/bookingcss.css'

const MAX_SEATS = 8   // frontend validation cap

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

// Build zone price legend from unique seatType → price pairs
function buildZoneLegend(seats) {
  const map = {}
  seats.forEach(s => {
    if (!map[s.seatType]) map[s.seatType] = s.price
  })
  // Sort: VIP first, then PREMIUM, then REGULAR
  const order = ['VIP', 'PREMIUM', 'REGULAR']
  return Object.entries(map)
    .sort(([a], [b]) => order.indexOf(a) - order.indexOf(b))
    .map(([type, price]) => ({ type, price }))
}

// ─── Toast (simple, no extra component) ──────────────────────────────────────

function useToast() {
  const [toast, setToast] = useState(null)
  function showToast(msg) {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }
  return { toast, showToast }
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function SeatSelectionPage() {
  const { showId }  = useParams()
  const navigate    = useNavigate()
  const location    = useLocation()
  const { toast, showToast } = useToast()

  // Booking context — passed from MovieShowsPage / TheatreShowsPage via state
  const {
    movieName       = '',
    posterUrl       = '',
    language        = '',
    ageRating       = '',
    durationMinutes = 0,
    theatreName     = '',
    screenName      = '',
    showDate        = '',
    startTime       = '',
    basePrice       = 0
  } = location.state || {}

  // ── Seat map state ──────────────────────────────────────────────────────────
  const [seatMap,  setSeatMap]  = useState(null)   // SeatMapResponseDTO
  const [loading,  setLoading]  = useState(true)
  const [mapError, setMapError] = useState(null)

  // ── Selection state ─────────────────────────────────────────────────────────
  // selectedSeats: Map<showSeatId → SeatRowResponseDTO>
  const [selectedMap, setSelectedMap] = useState(new Map())

  // ── Hold state ──────────────────────────────────────────────────────────────
  const [holding,   setHolding]   = useState(false)
  const [holdError, setHoldError] = useState(null)

  // ── Fetch seat map ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (!showId) return
    setLoading(true)
    setMapError(null)
    seatService
      .getSeatMap(showId)
      .then(res => setSeatMap(res.data?.data || null))
      .catch(() => setMapError('Could not load seat map. Please try again.'))
      .finally(() => setLoading(false))
  }, [showId])

  // ── Derived ─────────────────────────────────────────────────────────────────
  const selectedSeats  = useMemo(() => Array.from(selectedMap.values()), [selectedMap])
  const selectedIds    = useMemo(() => new Set(selectedMap.keys()), [selectedMap])
  const zoneLegend     = useMemo(() => seatMap ? buildZoneLegend(seatMap.seats) : [], [seatMap])

  // Resolved names from seatMap (fallback to location.state)
  const displayTheatre = seatMap?.theatreName || theatreName
  const displayScreen  = seatMap?.screenName  || screenName
  const displayMovie   = seatMap?.movieName   || movieName

  // ── Toggle seat ─────────────────────────────────────────────────────────────
  const handleToggle = useCallback((seat) => {
    setSelectedMap(prev => {
      const next = new Map(prev)
      if (next.has(seat.showSeatId)) {
        next.delete(seat.showSeatId)
      } else {
        // Frontend validation: max seats
        if (next.size >= MAX_SEATS) {
          showToast(`You can select up to ${MAX_SEATS} seats per booking.`)
          return prev
        }
        next.set(seat.showSeatId, seat)
      }
      return next
    })
    setHoldError(null)
  }, [])

  // ── Hold seats → navigate to payment ────────────────────────────────────────
  async function handleProceed() {
    // Frontend validation
    if (selectedSeats.length === 0) {
      showToast('Please select at least one seat.')
      return
    }
    if (selectedSeats.length > MAX_SEATS) {
      showToast(`Maximum ${MAX_SEATS} seats allowed per booking.`)
      return
    }

    setHolding(true)
    setHoldError(null)

    try {
      const seatIds = selectedSeats.map(s => s.showSeatId)
      const res = await seatService.holdSeats(showId, seatIds)
      const hold = res.data?.data  // SeatHoldResponseDTO

      // Navigate to payment with full booking context
      navigate('/payment', {
        state: {
          // Show / movie context
          showId,
          movieName:   displayMovie,
          posterUrl,
          language,
          ageRating,
          durationMinutes,
          theatreName: displayTheatre,
          screenName:  displayScreen,
          showDate,
          startTime,

          // Hold details from backend
          heldSeatIds:  hold.heldSeatIds,
          seatNumbers:  hold.seatNumbers,
          totalPrice:   hold.totalPrice,
          lockedUntil:  hold.lockedUntil,

          // Pricing breakdown for payment page
          selectedSeats: selectedSeats.map(s => ({
            showSeatId:  s.showSeatId,
            seatNumber:  s.seatNumber,
            seatType:    s.seatType,
            price:       s.price
          })),
          subtotal: selectedSeats.reduce((sum, s) => sum + s.price, 0),
          gst:      Math.round(selectedSeats.reduce((sum, s) => sum + s.price, 0) * 0.18),
          total:    hold.totalPrice
        }
      })
    } catch (err) {
      const msg = err.response?.data?.message || 'Some seats are no longer available. Please reselect.'
      setHoldError(msg)
      // Re-fetch seat map so newly locked/booked seats update
      seatService.getSeatMap(showId)
        .then(res => {
          setSeatMap(res.data?.data || null)
          setSelectedMap(new Map())  // clear selection after conflict
        })
        .catch(() => {})
    } finally {
      setHolding(false)
    }
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <>
      <Navbar />
      <SecondNavbar showFilters={false} />

      <div className="container my-3">
        <div className="row g-4">

          {/* ── LEFT: seat grid ── */}
          <div className="col-md-7">

            {/* Booking summary header */}
            <div className="seat-booking-summary mb-3">
              <h6 style={{ color: '#1a1a2e', fontWeight: 700, marginBottom: 4 }}>
                {(displayMovie || '—').toUpperCase()}
              </h6>
              <p style={{ color: '#6b6560', fontSize: '0.82rem', marginBottom: 8 }}>
                {displayTheatre}
              </p>
              <div className="d-flex flex-wrap gap-2">
                {showDate && (
                  <span className="seat-tag">{fmtDate(showDate)}</span>
                )}
                {startTime && (
                  <span className="seat-tag">{fmtTime(startTime)}</span>
                )}
                {displayScreen && (
                  <span className="seat-tag">{displayScreen.toUpperCase()}</span>
                )}
              </div>
            </div>

            {/* Zone price legend */}
            {zoneLegend.length > 0 && (
              <div className="zone-price-legend mb-3">
                {zoneLegend.map(({ type, price }) => (
                  <div key={type} className="zone-chip">
                    <span className="zone-chip-label">{type}</span>
                    <span className="zone-chip-sep">|</span>
                    <span className="zone-chip-price">₹ {price}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Seat count stats */}
            {seatMap && (
              <div style={{
                display: 'flex', gap: 16, marginBottom: 12,
                fontSize: '0.78rem', color: '#6b6560'
              }}>
                <span>
                  <i className="bi bi-circle-fill me-1" style={{ color: '#f7f3ee', fontSize: '0.6rem' }}></i>
                  Available: {seatMap.availableCount}
                </span>
                <span>
                  <i className="bi bi-circle-fill me-1" style={{ color: 'rgba(108,117,125,0.4)', fontSize: '0.6rem' }}></i>
                  Booked: {seatMap.bookedCount}
                </span>
                {seatMap.lockedCount > 0 && (
                  <span>
                    <i className="bi bi-circle-fill me-1" style={{ color: '#e67e22', fontSize: '0.6rem' }}></i>
                    In progress: {seatMap.lockedCount}
                  </span>
                )}
              </div>
            )}

            {/* Screen label */}
            <div className="screen-label mb-2">SCREEN</div>

            {/* Loading / Error / Grid */}
            {loading && (
              <div className="text-center py-5">
                <div className="spinner-border text-warning" role="status"></div>
                <p style={{ color: '#9a9490', marginTop: 10, fontSize: '0.88rem' }}>
                  Loading seat map…
                </p>
              </div>
            )}

            {!loading && mapError && (
              <div className="text-center py-5" style={{ color: '#9a9490' }}>
                <i className="bi bi-exclamation-circle"
                   style={{ fontSize: '2.4rem', display: 'block', marginBottom: 12, opacity: 0.5 }}></i>
                <p style={{ marginBottom: 12 }}>{mapError}</p>
                <button
                  className="btn btn-outline-warning btn-sm"
                  onClick={() => window.location.reload()}
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !mapError && seatMap && (
              <SeatGrid
                seats={seatMap.seats}
                selectedIds={selectedIds}
                onToggle={handleToggle}
              />
            )}

            {/* Eyes this way */}
            {!loading && !mapError && seatMap && (
              <div className="eyes-this-way mt-3">
                <i className="bi bi-eye-fill"></i>
                <span>Eyes this way</span>
                <i className="bi bi-eye-fill"></i>
              </div>
            )}

            {/* Legend */}
            <div className="seat-legend mt-3">
              <span className="legend-item">
                <span className="legend-box available"></span> Available
              </span>
              <span className="legend-item">
                <span className="legend-box selected-box"></span> Selected
              </span>
              <span className="legend-item">
                <span className="legend-box booked-box"></span> Booked / Locked
              </span>
            </div>

          </div>

          {/* ── RIGHT: summary + movie detail ── */}
          <div className="col-md-5 seat-right-col">

            <SeatSummaryPanel
              selectedSeats={selectedSeats}
              onProceed={handleProceed}
              holding={holding}
              holdError={holdError}
            />

            <SeatMovieDetail
              movieName={displayMovie}
              posterUrl={posterUrl}
              language={language}
              ageRating={ageRating}
              durationMinutes={durationMinutes}
              theatreName={displayTheatre}
              screenName={displayScreen}
              showDate={showDate}
              startTime={startTime}
              onAbort={() => navigate(-1)}
            />

          </div>
        </div>
      </div>

      <Footer />

      {/* Toast */}
      {toast && (
        <div className="seat-toast show">
          {toast}
        </div>
      )}
    </>
  )
}