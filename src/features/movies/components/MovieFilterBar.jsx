import { useMovies } from '../../../context/MovieContext'

export default function MovieFilterBar() {
  const { filters, applyFilter } = useMovies()

  function handleGenre(e) {
    applyFilter({ ...filters, genre: e.target.value })
  }
  function handleLanguage(e) {
    applyFilter({ ...filters, language: e.target.value })
  }
  function clearFilters() {
    applyFilter({ genre: '', language: '' })
  }

  return (
    <div className="d-flex align-items-center gap-2">
      <select className="form-select form-select-sm filter-select"
        value={filters.genre} onChange={handleGenre}>
        <option value="">Sort by Genre</option>
        <option value="Drama">Drama</option>
        <option value="Sci-Fi">Sci-Fi</option>
        <option value="Action/Thriller">Action/Thriller</option>
        <option value="Romance">Romance</option>
        <option value="Comedy">Comedy</option>
        <option value="Horror">Horror</option>
      </select>
      <select className="form-select form-select-sm filter-select"
        value={filters.language} onChange={handleLanguage}>
        <option value="">Sort by Language</option>
        <option value="Tamil">Tamil</option>
        <option value="English">English</option>
        <option value="Hindi">Hindi</option>
        <option value="Telugu">Telugu</option>
        <option value="Malayalam">Malayalam</option>
      </select>
      {(filters.genre || filters.language) && (
        <button className="guest-clear-filters-btn visible" onClick={clearFilters}>
          <i className="bi bi-x-circle"></i> Clear Filters
        </button>
      )}
    </div>
  )
}