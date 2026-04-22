import { useNavigate, useLocation } from 'react-router-dom'
import MovieFilterBar    from '../../features/movies/components/MovieFilterBar'
import TheatreSearchBar  from '../../features/theatre/components/TheatreSearchBar'
import { useTheatreSearch } from '../../features/theatre/context/TheatreSearchContext'

export default function SecondNavbar({ isGuest = false, showFilters = true }) {
  const navigate  = useNavigate()
  const location  = useLocation()

  const isMovies  = ['/', '/home', '/movies'].includes(location.pathname)
  const isTheatre = location.pathname.startsWith('/theatres')

  // Safe — returns null when not inside TheatreSearchProvider
  let theatreCtx = null
  try { theatreCtx = useTheatreSearch() } catch {}

  return (
    <nav className="navbar second-navbar">
      <div className="container-fluid px-3 d-flex align-items-center gap-4">
        <ul className="navbar-nav d-flex flex-row gap-3">
          <li className="nav-item">
            <a className={`nav-link ${isMovies ? 'active' : ''}`}
               style={{ cursor: 'pointer' }}
               onClick={() => navigate(isGuest ? '/' : '/home')}>
              MOVIES
            </a>
          </li>
          <li className="nav-item">
            <a className={`nav-link ${isTheatre ? 'active' : ''}`}
               style={{ cursor: 'pointer' }}
               onClick={() => navigate('/theatres')}>
              THEATRE
            </a>
          </li>
        </ul>

        {/* Show movie filters on movie pages */}
        {showFilters && isMovies && <MovieFilterBar />}

        {/* Show theatre search bar on theatre listing page only */}
        {isTheatre && !location.pathname.includes('/movies') && theatreCtx && (
          <TheatreSearchBar
            theatres={theatreCtx.allTheatres}
            onFilter={theatreCtx.setFiltered}
          />
        )}
      </div>
    </nav>
  )
}