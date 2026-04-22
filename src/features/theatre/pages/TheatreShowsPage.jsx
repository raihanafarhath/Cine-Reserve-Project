import { useEffect, useState, useMemo } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer from '../../../components/common/Footer'
import AuthModal from '../../../components/modals/LoginModal'
import TheatreShowsSidebar from '../components/TheatreShowsSidebar'
import TheatreShowCard from '../components/TheatreShowCard'
import showService from '../../../services/showService'
import '../../../assets/styles/bookingcss.css'

// ─── Helpers ──────────────────────────────────────────────────────────────────

// Returns next N days as [{ iso: 'YYYY-MM-DD', label: '20 Apr, Sun' }, ...]
function buildDateRange(n = 7) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() + i)
    return {
      iso:   d.toISOString().split('T')[0],
      label: d.toLocaleDateString('en-IN', {
        day: '2-digit', month: 'short', weekday: 'short'
      })
    }
  })
}

// "HH:MM:SS"  →  "10:00 AM"
function formatTime(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`
}

// 142  →  "2h 22m"
function formatDuration(mins) {
  if (!mins) return ''
  return `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function TheatreShowsPage() {
  const { theatreId } = useParams()
  const navigate      = useNavigate()
  const location      = useLocation()
  const { user }      = useAuth()

  // Theatre display info — passed from TheatreCard via navigate() state
  const theatreName = location.state?.theatreName    || ''
  const theatreAddr = location.state?.theatreAddress || ''

  const dates = useMemo(() => buildDateRange(7), [])

  const [selectedDate, setSelectedDate] = useState(dates[0].iso)
  const [priceFilter,  setPriceFilter]  = useState('Any Price')
  const [shows,        setShows]        = useState([])
  const [loading,      setLoading]      = useState(false)
  const [error,        setError]        = useState(null)

  const [authModal,  setAuthModal]  = useState(false)
  const [authView,   setAuthView]   = useState('login')

  // ── Fetch shows whenever theatre or date changes ────────────────────────────
  useEffect(() => {
    if (!theatreId) return
    setLoading(true)
    setError(null)
    showService
      .getShowsByTheatre(theatreId, selectedDate)
      .then(res => setShows(res.data?.data || []))
      .catch(() => {
        setShows([])
        setError('Could not load shows. Please try again.')
      })
      .finally(() => setLoading(false))
  }, [theatreId, selectedDate])

  // ── Group shows by movieId, apply price filter ──────────────────────────────
  const movieGroups = useMemo(() => {
    // 1. Apply price filter
    let list = shows
    if (priceFilter !== 'Any Price') {
      list = list.filter(s => {
        const p = s.basePrice
        if (priceFilter === 'Under ₹150')   return p < 150
        if (priceFilter === '₹150 - ₹250') return p >= 150 && p <= 250
        if (priceFilter === 'Above ₹250')  return p > 250
        return true
      })
    }

    // 2. Group by movieId (fall back to movieName for safety)
    const map = {}
    list.forEach(show => {
      const key = show.movieId ?? show.movieName
      if (!map[key]) {
        map[key] = {
          movieId:         show.movieId,
          movieName:       show.movieName,
          language:        show.language        || '',
          ageRating:       show.ageRating        || '',
          durationMinutes: show.durationMinutes  || 0,
          posterUrl:       show.posterUrl        || '',
          screenName:      show.screenName       || '',
          minPrice:        show.basePrice,
          shows:           []
        }
      }
      // Track lowest ticket price for this movie
      if (show.basePrice < map[key].minPrice) map[key].minPrice = show.basePrice
      map[key].shows.push(show)
    })

    return Object.values(map)
  }, [shows, priceFilter])

  // ── Handlers ────────────────────────────────────────────────────────────────
  function handleSlotClick(show) {
    // Pass everything the booking page will need via state
    navigate(`/booking/${show.showId}`, {
      state: {
        showId:      show.showId,
        movieName:   show.movieName,
        posterUrl:   show.posterUrl,
        language:    show.language,
        ageRating:   show.ageRating,
        theatreName: theatreName || show.theatreName,
        screenName:  show.screenName,
        showDate:    show.showDate,
        startTime:   show.startTime,
        basePrice:   show.basePrice
      }
    })
  }

  function openLogin() {
    setAuthView('login')
    setAuthModal(true)
  }

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <>
      <Navbar
        onLoginClick={() => { setAuthView('login');  setAuthModal(true) }}
        onSignupClick={() => { setAuthView('signup'); setAuthModal(true) }}
      />
      <SecondNavbar showFilters={false} />

      <div className="container-fluid p-0">
        <div className="row g-0" style={{ minHeight: 'calc(100vh - 120px)' }}>

          {/* ── Sidebar ── */}
          <TheatreShowsSidebar
            dates={dates}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            priceFilter={priceFilter}
            onPriceChange={setPriceFilter}
          />

          {/* ── Main panel ── */}
          <div className="col-md-9 col-lg-10 shows-panel">

            {/* Theatre heading */}
            <div className="theatre-heading mb-4">
              <h5
                className="text-warning mb-1"
                style={{ fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase' }}
              >
                {theatreName || '—'}
              </h5>
              {theatreAddr && (
                <p className="text-muted mb-0" style={{ fontSize: '0.82rem' }}>
                  <i className="bi bi-geo-alt-fill me-1"></i>
                  {theatreAddr}
                </p>
              )}
            </div>

            {/* ── States ── */}

            {loading && (
              <div className="text-center py-5">
                <div className="spinner-border text-warning" role="status"></div>
                <p style={{ color: '#9a9490', marginTop: 12, fontSize: '0.88rem' }}>
                  Loading shows…
                </p>
              </div>
            )}

            {!loading && error && (
              <div className="text-center py-5" style={{ color: '#9a9490' }}>
                <i className="bi bi-exclamation-circle"
                   style={{ fontSize: '2.4rem', display: 'block', marginBottom: 12, opacity: 0.5 }}
                ></i>
                <p style={{ fontSize: '0.95rem', marginBottom: 12 }}>{error}</p>
                <button
                  className="btn btn-outline-warning btn-sm"
                  onClick={() => setSelectedDate(s => s)}
                >
                  Try Again
                </button>
              </div>
            )}

            {!loading && !error && movieGroups.length === 0 && (
              <div className="text-center py-5" style={{ color: '#9a9490' }}>
                <i className="bi bi-camera-reels"
                   style={{ fontSize: '2.8rem', display: 'block', marginBottom: 14, opacity: 0.5 }}
                ></i>
                <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: 4 }}>
                  No shows available
                </p>
                <p style={{ fontSize: '0.87rem', opacity: 0.8 }}>
                  {priceFilter !== 'Any Price'
                    ? 'No shows match the selected price filter.'
                    : 'No shows scheduled for this date at this theatre.'}
                </p>
                {priceFilter !== 'Any Price' && (
                  <button
                    className="btn btn-outline-warning btn-sm mt-2"
                    onClick={() => setPriceFilter('Any Price')}
                  >
                    Clear Filter
                  </button>
                )}
              </div>
            )}

            {!loading && !error && movieGroups.map(group => (
              <TheatreShowCard
                key={group.movieId ?? group.movieName}
                group={group}
                user={user}
                formatTime={formatTime}
                formatDuration={formatDuration}
                onSlotClick={handleSlotClick}
                onLoginRequired={openLogin}
              />
            ))}

          </div>
        </div>
      </div>

      <Footer />

      <AuthModal
        show={authModal}
        onClose={() => setAuthModal(false)}
        initialView={authView}
      />
    </>
  )
}