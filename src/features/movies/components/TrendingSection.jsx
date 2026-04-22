import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMovies } from '../../../context/MovieContext'
import MovieCard from './MovieCard'

const CARDS_PER_PAGE = 4

export default function TrendingSection({ isGuest = false, onBookClick }) {
  const { trendingMovies, loading } = useMovies()
  const navigate = useNavigate()
  const [page, setPage] = useState(0)

  const totalPages = Math.ceil(trendingMovies.length / CARDS_PER_PAGE)
  const visible    = trendingMovies.slice(page * CARDS_PER_PAGE, (page + 1) * CARDS_PER_PAGE)

  return (
    <section className="container my-5">
      <div className="section-header mb-4">
        <div className="d-flex align-items-center gap-2">
          <i className="bi bi-fire text-warning fs-5"></i>
          <h5 className="section-title mb-0">Trending Now</h5>
        </div>

        {/* ✅ /movies is public — guests can browse too */}
        <a className="see-all-btn" style={{ cursor: 'pointer' }}
          onClick={() => navigate('/movies')}>
          See All <i className="bi bi-arrow-right ms-1"></i>
        </a>
      </div>

      {loading ? (
        <div className="d-flex justify-content-center py-5">
          <div className="spinner-border" style={{ color: '#1b2a4a' }} role="status"></div>
        </div>
      ) : trendingMovies.length === 0 ? (
        <div className="text-center py-5" style={{ color: '#6b6560' }}>
          <i className="bi bi-film" style={{ fontSize: '2rem', display: 'block', marginBottom: 8 }}></i>
          No trending movies available right now.
        </div>
      ) : (
        <div className="movie-row-wrapper position-relative">
          <button className="movie-nav-btn movie-nav-prev"
            onClick={() => setPage(p => Math.max(p - 1, 0))}
            disabled={page === 0}
            style={{ opacity: page === 0 ? 0.3 : 1 }}>
            <i className="bi bi-chevron-left"></i>
          </button>

          <div className="movie-scroll-container" style={{ flex: 1 }}>
            <div className="movie-row">
              {visible.map(movie => (
                <div key={movie.movieId} className="movie-card-item">
                  <MovieCard movie={movie} isGuest={isGuest} onBookClick={onBookClick} />
                </div>
              ))}
            </div>
          </div>

          <button className="movie-nav-btn movie-nav-next"
            onClick={() => setPage(p => Math.min(p + 1, totalPages - 1))}
            disabled={page >= totalPages - 1}
            style={{ opacity: page >= totalPages - 1 ? 0.3 : 1 }}>
            <i className="bi bi-chevron-right"></i>
          </button>
        </div>
      )}
    </section>
  )
}