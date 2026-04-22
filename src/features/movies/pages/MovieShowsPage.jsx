import { useEffect, useState, useMemo } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import { useCity } from '../../../context/CityContext'
import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer from '../../../components/common/Footer'
import AuthModal from '../../../components/modals/LoginModal'
import MovieShowsSidebar from '../components/MovieShowsSidebar'
import MovieTheatreCard from '../components/MovieTheatreCard'
import showService from '../../../services/showService'
import '../../../assets/styles/bookingcss.css'

// ─── Helpers ──────────────────────────────────────────────────────────────────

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

// "HH:MM:SS" → "10:00 AM"
function formatTime(timeStr) {
  if (!timeStr) return ''
  const [h, m] = timeStr.split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${period}`
}

// "HH:MM:SS" → decimal hours (for time-of-day filter)
function toHour(timeStr) {
  if (!timeStr) return 0
  const [h, m] = timeStr.split(':').map(Number)
  return h + m / 60
}

function matchesTime(timeStr, filter) {
  const h = toHour(timeStr)
  switch (filter) {
    case 'Morning (before 12)': return h < 12
    case 'Afternoon (12–4)':    return h >= 12 && h < 16
    case 'Evening (4–8)':       return h >= 16 && h < 20
    case 'Night (after 8)':     return h >= 20
    default:                    return true
  }
}

function matchesPrice(price, filter) {
  switch (filter) {
    case 'Under ₹150':   return price < 150
    case '₹150 - ₹250': return price >= 150 && price <= 250
    case 'Above ₹250':  return price > 250
    default:             return true
  }
}

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function MovieShowsPage() {
  const { movieId }       = useParams()
  const navigate          = useNavigate()
  const location          = useLocation()
  const { user }          = useAuth()
  const { selectedCity }  = useCity()

  // Movie display info — passed via navigate() state from the movie card
  const movieName   = location.state?.movieName   || ''
  const posterUrl   = location.state?.posterUrl   || ''
  const bannerUrl   = location.state?.bannerUrl   || ''
  const language    = location.state?.language    || ''
  const ageRating   = location.state?.ageRating   || ''
  const durationMin = location.state?.durationMinutes || 0

  const dates = useMemo(() => buildDateRange(7), [])

  const [selectedDate, setSelectedDate] = useState(dates[0].iso)
  const [timeFilter,   setTimeFilter]   = useState('Any Time')
  const [priceFilter,  setPriceFilter]  = useState('Any Price')

  const [shows,   setShows]   = useState([])
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState(null)

  const [authModal, setAuthModal] = useState(false)
  const [authView,  setAuthView]  = useState('login')

  // duration display
  const duration = durationMin
    ? `${Math.floor(durationMin / 60)}h ${String(durationMin % 60).padStart(2, '0')}m`
    : ''

  // ── Fetch shows for this movie + date ─────────────────────────────────────
  useEffect(() => {
    if (!movieId) return
    setLoading(true)
    setError(null)
    showService
      .getShowsByMovie(movieId, selectedDate)
      .then(res => setShows(res.data?.data || []))
      .catch(() => {
        setShows([])
        setError('Could not load shows. Please try again.')
      })
      .finally(() => setLoading(false))
  }, [movieId, selectedDate])

  // ── Filter + group by theatre ─────────────────────────────────────────────
  const theatreGroups = useMemo(() => {
    let list = shows

    // 1. Filter by selected city (cityName field in ShowResponseDTO)
    if (selectedCity?.cityName) {
      list = list.filter(s =>
        (s.cityName || '').toLowerCase() === selectedCity.cityName.toLowerCase()
      )
    }

    // 2. Time filter
    if (timeFilter !== 'Any Time') {
      list = list.filter(s => matchesTime(s.startTime, timeFilter))
    }

    // 3. Price filter
    if (priceFilter !== 'Any Price') {
      list = list.filter(s => matchesPrice(s.basePrice, priceFilter))
    }

    // 4. Group by theatreName
    const map = {}
    list.forEach(show => {
      const key = show.theatreName
      if (!map[key]) {
        map[key] = {
          theatreName:    show.theatreName,
          theatreAddress: show.cityName,   // ShowResponseDTO has cityName; area comes from theatreName context
          screenName:     show.screenName,
          minPrice:       show.basePrice,
          shows:          []
        }
      }
      if (show.basePrice < map[key].minPrice) map[key].minPrice = show.basePrice
      map[key].shows.push(show)
    })

    return Object.values(map)
  }, [shows, selectedCity, timeFilter, priceFilter])

  const hasActiveFilter = timeFilter !== 'Any Time' || priceFilter !== 'Any Price'

  function clearFilters() {
    setTimeFilter('Any Time')
    setPriceFilter('Any Price')
  }

  function handleSlotClick(show) {
    navigate(`/booking/${show.showId}`, {
      state: {
        showId:      show.showId,
        movieName:   show.movieName   || movieName,
        posterUrl:   show.posterUrl   || posterUrl,
        language:    show.language    || language,
        ageRating:   show.ageRating   || ageRating,
        theatreName: show.theatreName,
        screenName:  show.screenName,
        showDate:    show.showDate,
        startTime:   show.startTime,
        basePrice:   show.basePrice
      }
    })
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <Navbar
        onLoginClick={() => { setAuthView('login');  setAuthModal(true) }}
        onSignupClick={() => { setAuthView('signup'); setAuthModal(true) }}
      />
      <SecondNavbar showFilters={false} />

      {/* ── Movie banner ── */}
      <div
        className="booking-banner"
        style={{
          backgroundImage: bannerUrl
            ? `url(${bannerUrl})`
            : posterUrl
              ? `url(${posterUrl})`
              : 'none',
          background: (!bannerUrl && !posterUrl) ? '#1b2a4a' : undefined
        }}
      >
        <div className="booking-banner-overlay"></div>
        <div className="booking-banner-content container">
          <div className="d-flex align-items-center gap-4 px-3">

            {posterUrl && (
              <img
                src={posterUrl}
                alt={movieName}
                onError={e => { e.target.style.display = 'none' }}
                style={{
                  height:       90,
                  width:        65,
                  objectFit:    'cover',
                  borderRadius: 8,
                  flexShrink:   0,
                  boxShadow:    '0 4px 16px rgba(0,0,0,0.4)'
                }}
              />
            )}

            <div>
              <h4 style={{
                color:       '#ffffff',
                fontWeight:  700,
                margin:      '0 0 6px',
                letterSpacing: '1px',
                textTransform: 'uppercase'
              }}>
                {movieName}
              </h4>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                {language && (
                  <span style={{
                    background:   'rgba(255,255,255,0.15)',
                    color:        '#ffffff',
                    borderRadius: 4,
                    padding:      '2px 10px',
                    fontSize:     '0.78rem',
                    fontWeight:   600
                  }}>
                    {language}
                  </span>
                )}
                {ageRating && (
                  <span style={{
                    background:   'rgba(255,255,255,0.15)',
                    color:        '#ffffff',
                    borderRadius: 4,
                    padding:      '2px 10px',
                    fontSize:     '0.78rem',
                    fontWeight:   600
                  }}>
                    {ageRating}
                  </span>
                )}
                {duration && (
                  <span style={{ color: '#c8d4e8', fontSize: '0.82rem' }}>
                    <i className="bi bi-clock me-1"></i>{duration}
                  </span>
                )}
                {selectedCity && (
                  <span style={{ color: '#c8d4e8', fontSize: '0.82rem' }}>
                    <i className="bi bi-geo-alt me-1"></i>{selectedCity.cityName}
                  </span>
                )}
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ── Main layout ── */}
      <div className="container-fluid p-0">
        <div className="row g-0" style={{ minHeight: 'calc(100vh - 220px)' }}>

          {/* Sidebar */}
          <MovieShowsSidebar
            movieName={movieName}
            dates={dates}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
            timeFilter={timeFilter}
            onTimeChange={setTimeFilter}
            priceFilter={priceFilter}
            onPriceChange={setPriceFilter}
            hasActiveFilter={hasActiveFilter}
            onClearFilters={clearFilters}
          />

          {/* Shows panel */}
          <div className="col-md-9 col-lg-10 shows-panel">

            {/* City warning — if no city selected */}
            {!selectedCity && (
              <div style={{
                background:   'rgba(27,42,74,0.06)',
                border:       '1px solid rgba(27,42,74,0.15)',
                borderRadius: 10,
                padding:      '12px 18px',
                marginBottom: 20,
                display:      'flex',
                alignItems:   'center',
                gap:          10,
                fontSize:     '0.87rem',
                color:        '#6b6560'
              }}>
                <i className="bi bi-geo-alt text-warning"></i>
                Select a city from the top bar to see theatres near you.
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div className="text-center py-5">
                <div className="spinner-border text-warning" role="status"></div>
                <p style={{ color: '#9a9490', marginTop: 12, fontSize: '0.88rem' }}>
                  Loading shows…
                </p>
              </div>
            )}

            {/* Error */}
            {!loading && error && (
              <div className="text-center py-5" style={{ color: '#9a9490' }}>
                <i className="bi bi-exclamation-circle"
                   style={{ fontSize: '2.4rem', display: 'block', marginBottom: 12, opacity: 0.5 }}></i>
                <p style={{ fontSize: '0.95rem', marginBottom: 12 }}>{error}</p>
                <button
                  className="btn btn-outline-warning btn-sm"
                  onClick={() => setSelectedDate(s => s)}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* Empty */}
            {!loading && !error && theatreGroups.length === 0 && (
              <div className="text-center py-5" style={{ color: '#9a9490' }}>
                <i className="bi bi-camera-reels"
                   style={{ fontSize: '2.8rem', display: 'block', marginBottom: 14, opacity: 0.5 }}></i>
                <p style={{ fontSize: '1rem', fontWeight: 500, marginBottom: 4 }}>
                  No shows available
                </p>
                <p style={{ fontSize: '0.87rem', opacity: 0.8 }}>
                  {!selectedCity
                    ? 'Please select a city to see shows.'
                    : hasActiveFilter
                      ? 'No shows match your filters.'
                      : `No shows scheduled in ${selectedCity.cityName} for this date.`
                  }
                </p>
                {hasActiveFilter && (
                  <button
                    className="btn btn-outline-warning btn-sm mt-2"
                    onClick={clearFilters}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            )}

            {/* Theatre cards */}
            {!loading && !error && theatreGroups.map(group => (
              <MovieTheatreCard
                key={group.theatreName}
                theatreName={group.theatreName}
                theatreAddress={group.theatreAddress}
                screenName={group.screenName}
                minPrice={group.minPrice}
                shows={group.shows}
                formatTime={formatTime}
                onSlotClick={handleSlotClick}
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