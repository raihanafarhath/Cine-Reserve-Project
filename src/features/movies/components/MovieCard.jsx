import { useNavigate } from 'react-router-dom'

export default function MovieCard({ movie, isGuest = false, onBookClick }) {
  const navigate = useNavigate()

  function handleBook() {
    if (isGuest) { onBookClick?.(); return }
    navigate(`/movies/${movie.movieId || movie.id}/shows`, {
      state: {
        movieName:       movie.movieName  || movie.name  || movie.title || '',
        posterUrl:       movie.posterUrl  || movie.imageUrl || '',
        bannerUrl:       movie.bannerUrl  || '',
        language:        movie.language   || '',
        ageRating:       movie.ageRating  ? movie.ageRating.toString() : '',
        durationMinutes: movie.durationMinutes || 0
      }
    })
  }

  function handleDetails() {
    if (isGuest) { onBookClick?.(); return }
    navigate(`/movies/${movie.movieId || movie.id}`)
  }

  const imgSrc = movie.posterUrl || movie.imageUrl || '/assets/images/movies/movie1.jpg'

  return (
    <div className="movie-card">
      <img
        src={imgSrc}
        alt={movie.movieName || movie.name || movie.title}
        onError={e => { e.target.src = '/assets/images/movies/movie1.jpg' }}
      />
      <h5 className="mt-3" style={{ color: '#1a1a2e' }}>
        {movie.movieName || movie.name || movie.title}
      </h5>
      <p style={{ color: '#1b2a4a', fontSize: '0.85rem', marginBottom: 0 }}>
        {movie.genre}
      </p>
      <p style={{ color: '#6b6560', fontSize: '0.82rem' }}>
        {movie.language}
      </p>
      <button className="btn btn-warning w-100 mb-2" onClick={handleBook}>
        Book Now
      </button>
      <button className="btn btn-outline-warning w-100" onClick={handleDetails}>
        View Details
      </button>
    </div>
  )
}