import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext'
import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer from '../../../components/common/Footer'
import AuthModal from '../../../components/modals/LoginModal'
import movieService from '../../../services/movieService'
import '../../../assets/styles/movie-details.css'

function fmtDuration(mins) {
  if (!mins) return '—'
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h ? `${h}h ${m > 0 ? m + 'm' : ''}`.trim() : `${m}m`
}

function fmtRating(r) {
  if (r == null) return '—'
  return Number(r).toFixed(1)
}

export default function MovieDetailsPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [movie, setMovie] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [authModal, setAuthModal] = useState(false)
  const [authView, setAuthView] = useState('login')

  useEffect(() => {
    setLoading(true)
    movieService
      .getById(id)
      .then(res => setMovie(res.data?.data))
      .catch(() => setError('Movie not found.'))
      .finally(() => setLoading(false))
  }, [id])

  function handleBookNow() {
    if (!movie) return
    if (!user) {
      setAuthView('login')
      setAuthModal(true)
      return
    }
    navigate(`/movies/${movie.movieId}/shows`, {
      state: {
        movieName: movie.movieName || '',
        posterUrl: movie.posterUrl || '',
        bannerUrl: movie.bannerUrl || '',
        language: movie.language || '',
        ageRating: movie.ageRating ? movie.ageRating.toString() : '',
        durationMinutes: movie.durationMinutes || 0,
      },
    })
  }

  if (loading) {
    return (
      <div>
        <Navbar
          onLoginClick={() => { setAuthView('login'); setAuthModal(true) }}
          onSignupClick={() => { setAuthView('signup'); setAuthModal(true) }}
        />
        <SecondNavbar />
        <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="spinner-border" style={{ color: '#1b2a4a', width: 48, height: 48 }} role="status" />
        </div>
        <Footer />
        <AuthModal show={authModal} onClose={() => setAuthModal(false)} initialView={authView} />
      </div>
    )
  }

  if (error || !movie) {
    return (
      <div>
        <Navbar
          onLoginClick={() => { setAuthView('login'); setAuthModal(true) }}
          onSignupClick={() => { setAuthView('signup'); setAuthModal(true) }}
        />
        <SecondNavbar />
        <div style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
          <i className="bi bi-film" style={{ fontSize: '3rem', color: '#1b2a4a' }}></i>
          <p style={{ color: '#6b6560' }}>{error || 'Movie not found.'}</p>
          <button className="btn btn-warning" onClick={() => navigate('/movies')}>Back to Movies</button>
        </div>
        <Footer />
        <AuthModal show={authModal} onClose={() => setAuthModal(false)} initialView={authView} />
      </div>
    )
  }

  const { movieName, language, genre, durationMinutes, rating, ageRating, posterUrl, bannerUrl, description, status, trailerUrl } = movie
  const isActive = !status || status === 'NOW_SHOWING'

  return (
    <div>
      <Navbar
        onLoginClick={() => { setAuthView('login'); setAuthModal(true) }}
        onSignupClick={() => { setAuthView('signup'); setAuthModal(true) }}
      />
      <SecondNavbar />

      <div
        className="movie-banner"
        style={{ backgroundImage: `url('${bannerUrl || posterUrl || '/assets/images/banner1-bg.jpg'}')` }}
      >
        <div className="movie-banner-overlay" />
        <div className="container movie-banner-content">
          <div className="row align-items-center g-4">

            <div className="col-md-7">
              <span className="now-showing-badge">
                {isActive ? 'Now Showing' : (status || 'Upcoming')}
              </span>
              <h1 className="movie-main-title">{movieName}</h1>

              <p className="movie-meta-small">
                {ageRating && <span className="me-2">{ageRating}</span>}
                {durationMinutes > 0 && <span>{fmtDuration(durationMinutes)}</span>}
                {genre && <span> &nbsp;|&nbsp; {genre}</span>}
                {language && <span> &nbsp;|&nbsp; {language}</span>}
                {rating != null && (
                  <span>
                    {' '}&nbsp;|&nbsp;{' '}
                    <i className="bi bi-star-fill me-1" style={{ color: '#ffc107' }}></i>
                    {fmtRating(rating)}
                  </span>
                )}
              </p>

              {!isActive && (
                <div className="alert alert-warning py-2 px-3 d-inline-flex align-items-center gap-2 mb-3" style={{ fontSize: '0.82rem' }}>
                  <i className="bi bi-exclamation-triangle-fill"></i>
                  Booking unavailable for this movie.
                </div>
              )}

              <div className="d-flex align-items-center flex-wrap gap-3 mt-3">
                <button
                  className="btn btn-warning book-now-main"
                  onClick={handleBookNow}
                  disabled={!isActive}
                >
                  Book Now
                </button>

                {trailerUrl && (
                  <a
                  href={trailerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-outline-warning book-now-main"
                  >
                  <i className="bi bi-play-circle-fill me-2"></i>
                  Watch Trailer 
                  </a>
                )}
              </div>
            </div>

            <div className="col-md-5 d-flex justify-content-center justify-content-md-end">
              <img
                src={posterUrl || '/assets/images/movies/movie1.jpg'}
                alt={movieName}
                className="detail-poster"
                onError={e => { e.target.src = '/assets/images/movies/movie1.jpg' }}
              />
            </div>

          </div>
        </div>
      </div>

      {description && (
        <section className="container my-4">
          <div className="row">
            <div className="col-md-9">
              <p className="movie-story">{description}</p>
            </div>
          </div>
        </section>
      )}

      <section className="container mb-4">
        <div className="row g-3">
          <div className="col-md-4 col-6">
            <div className="info-pill">
              <span className="info-pill-label">Movie Name</span>
              <span className="info-pill-value">{movieName}</span>
            </div>
          </div>
          <div className="col-md-4 col-6">
            <div className="info-pill">
              <span className="info-pill-label">Genre</span>
              <span className="info-pill-value">{genre || '—'}</span>
            </div>
          </div>
          <div className="col-md-4 col-6">
            <div className="info-pill">
              <span className="info-pill-label">Language</span>
              <span className="info-pill-value">{language || '—'}</span>
            </div>
          </div>
          <div className="col-md-4 col-6">
            <div className="info-pill">
              <span className="info-pill-label">Duration</span>
              <span className="info-pill-value">{fmtDuration(durationMinutes)}</span>
            </div>
          </div>
          <div className="col-md-4 col-6">
            <div className="info-pill">
              <span className="info-pill-label">Age Rating</span>
              <span className="info-pill-value">{ageRating || '—'}</span>
            </div>
          </div>
          <div className="col-md-4 col-6">
            <div className="info-pill">
              <span className="info-pill-label">Rating</span>
              <span className="info-pill-value">
                <i className="bi bi-star-fill text-warning me-1"></i>
                {fmtRating(rating)}
              </span>
            </div>
          </div>
        </div>

        <div className="text-center mt-5 mb-4">
          <button
            className="btn btn-warning big-book-btn"
            onClick={handleBookNow}
            disabled={!isActive}
          >
            Book Now
          </button>
          {!isActive && (
            <p className="mt-2" style={{ color: '#6b6560', fontSize: '0.82rem' }}>
              Booking is not available for this movie at the moment.
            </p>
          )}
        </div>
      </section>

      <Footer />

      <AuthModal
        show={authModal}
        onClose={() => setAuthModal(false)}
        initialView={authView}
      />
    </div>
  )
}