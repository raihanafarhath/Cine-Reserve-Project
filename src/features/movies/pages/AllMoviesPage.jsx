// src/features/movies/pages/AllMoviesPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMovies } from '../../../context/MovieContext'
import { useAuth }   from '../../../context/AuthContext'
import Navbar        from '../../../components/common/Navbar'
import SecondNavbar  from '../../../components/common/SecondNavbar'
import Footer        from '../../../components/common/Footer'
import LoginModal    from '../../../components/modals/LoginModal'

const STATUS_BADGE = {
  NOW_SHOWING: { label: 'Now Showing', cls: 'badge bg-success'             },
  UPCOMING:    { label: 'Coming Soon', cls: 'badge bg-warning text-dark'   },
  ENDED:       { label: 'Ended',       cls: 'badge bg-secondary'            },
}

export default function AllMoviesPage() {
  const { allMovies, loading } = useMovies()
  const { isAuthenticated }    = useAuth()
  const navigate               = useNavigate()

  const [showLogin, setShowLogin] = useState(false)
  const [pendingId, setPendingId] = useState(null)

  // ── Book Now: guests see login modal, logged-in users go straight to booking ──
  function handleBookNow(movieId) {
    if (isAuthenticated) {
      navigate(`/theatre-shows/${movieId}`)
    } else {
      setPendingId(movieId)
      setShowLogin(true)
    }
  }

  // ── View Details: open to everyone, no login required ──
  function handleViewDetails(movieId) {
    navigate(`/movies/${movieId}`)
  }

  // ── After successful login, continue to booking ──
  function onLoginSuccess() {
    setShowLogin(false)
    if (pendingId) navigate(`/theatre-shows/${pendingId}`)
  }

  return (
    <>
      {/* Navbar handles guest vs logged-in state internally via AuthContext */}
      <Navbar />
      <SecondNavbar showFilters />

      <section className="container my-4">
        <div className="section-header mb-4">
          <div className="d-flex align-items-center gap-2">
            <i className="bi bi-grid text-warning fs-5"></i>
            <h5 className="section-title mb-0">All Movies</h5>
          </div>
          <span className="text-muted" style={{ fontSize: '0.83rem' }}>
            {allMovies.length} movie{allMovies.length !== 1 ? 's' : ''} found
          </span>
        </div>

        {loading ? (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border" style={{ color: '#1b2a4a' }}></div>
          </div>
        ) : allMovies.length === 0 ? (
          <p className="text-muted text-center py-4">No movies match your filter.</p>
        ) : (
          <div className="row">
            {allMovies.map(movie => (
              <div key={movie.movieId} className="col-md-4 mb-4">
                <div className="movie-card">

                  {/* Poster */}
                  <img
                    src={movie.posterUrl || '/assets/images/placeholder.jpg'}
                    alt={movie.movieName}
                    onError={e => { e.target.src = '/assets/images/placeholder.jpg' }}
                  />

                  {/* Status badge from backend (NOW_SHOWING / UPCOMING / ENDED) */}
                  {movie.status && STATUS_BADGE[movie.status] && (
                    <span
                      className={`${STATUS_BADGE[movie.status].cls} mt-2 d-inline-block`}
                      style={{ fontSize: '0.72rem' }}
                    >
                      {STATUS_BADGE[movie.status].label}
                    </span>
                  )}

                  <h5 className="mt-2 text-light">{movie.movieName}</h5>
                  <p className="text-warning mb-0" style={{ fontSize: '0.85rem' }}>{movie.genre}</p>
                  <p className="text-muted"        style={{ fontSize: '0.82rem' }}>{movie.language}</p>

                  {/* Book Now — guests get login modal */}
                  <button
                    className="btn btn-warning w-100 mb-2"
                    onClick={() => handleBookNow(movie.movieId)}
                  >
                    Book Now
                  </button>

                  {/* View Details — always accessible */}
                  <button
                    className="btn btn-outline-warning w-100"
                    onClick={() => handleViewDetails(movie.movieId)}
                  >
                    View Details
                  </button>

                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <Footer />

      {/* Login modal — only mounts when a guest clicks Book Now */}
      {showLogin && (
        <LoginModal
          onClose={() => setShowLogin(false)}
          onSuccess={onLoginSuccess}
        />
      )}
    </>
  )
}