import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useMovies } from '../../../context/MovieContext'

const FALLBACK_SLIDES = [
  { bg: '/assets/images/banner1-bg.jpg', side: '/assets/images/banner1-side.jpg',
    title: 'WITH LOVE', desc: 'Sathya agrees to a blind date and rediscovers a forgotten school connection that slowly blossoms into a beautiful new love story.' },
  { bg: '/assets/images/banner2-bg.jpeg', side: '/assets/images/banner2-side.jpg',
    title: 'LEO', desc: "A cafe owner's quiet life is shattered when dangerous people from his past come looking for him." },
  { bg: '/assets/images/banner3-bg.jpeg', side: '/assets/images/banner3-side.jpg',
    title: 'SPIDER MAN NO WAY HOME', desc: "When Dr. Strange's spell goes awry, Peter Parker is forced to face the greatest challenge of his life." },
]

export default function HeroCarousel({ isGuest = false, onBookClick }) {
  const { trendingMovies } = useMovies()
  const navigate = useNavigate()
  const [active, setActive] = useState(0)

  const slides = trendingMovies.length > 0
    ? trendingMovies.slice(0, 3).map((m, i) => ({
        bg:              m.bannerUrl        || FALLBACK_SLIDES[i % 3].bg,
        side:            m.posterUrl        || FALLBACK_SLIDES[i % 3].side,
        title:           m.movieName        || FALLBACK_SLIDES[i % 3].title,
        desc:            m.description      || FALLBACK_SLIDES[i % 3].desc,
        // fields needed by MovieShowsPage banner
        movieId:         m.movieId,
        movieName:       m.movieName        || '',
        posterUrl:       m.posterUrl        || '',
        bannerUrl:       m.bannerUrl        || '',
        language:        m.language         || '',
        ageRating:       m.ageRating        ? m.ageRating.toString() : '',
        durationMinutes: m.durationMinutes  || 0,
      }))
    : FALLBACK_SLIDES

  useEffect(() => {
    const timer = setInterval(() => setActive(a => (a + 1) % slides.length), 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  const slide = slides[active]

  function handleBookNow() {
    // Guest — open login modal instead
    if (isGuest) { onBookClick?.(); return }

    // No movieId means we're on a fallback slide — nothing to navigate to
    if (!slide.movieId) { onBookClick?.(); return }

    navigate(`/movies/${slide.movieId}/shows`, {
      state: {
        movieName:       slide.movieName,
        posterUrl:       slide.posterUrl,
        bannerUrl:       slide.bannerUrl,
        language:        slide.language,
        ageRating:       slide.ageRating,
        durationMinutes: slide.durationMinutes,
      }
    })
  }

  return (
    <div style={{ position: 'relative', height: 450, overflow: 'hidden' }}>
      <div
        className="hero-slide"
        style={{
          backgroundImage: `url('${slide.bg}')`,
          height: '100%',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          position: 'relative'
        }}
      >
        <div className="hero-overlay"></div>
        <div className="container hero-content" style={{ height: '100%' }}>
          <div>
            <h2 style={{ color: '#fff' }}>{slide.title}</h2>
            <p style={{ color: '#c8d4e8', maxWidth: 500 }}>{slide.desc}</p>
            <button
              className="btn btn-warning book-btn mt-2"
              onClick={handleBookNow}
            >
              Book Now
            </button>
          </div>
          <img
            src={slide.side}
            className="hero-side-img"
            alt={slide.title}
            onError={e => { e.target.style.display = 'none' }}
          />
        </div>
      </div>

      {/* Prev */}
      <button
        onClick={() => setActive(a => (a - 1 + slides.length) % slides.length)}
        className="carousel-control-prev"
        style={{
          position: 'absolute', top: '50%', left: 15,
          transform: 'translateY(-50%)', zIndex: 10,
          border: 'none', background: 'rgba(255,255,255,0.25)',
          borderRadius: '50%', width: 50, height: 50
        }}
      >
        <span className="carousel-control-prev-icon"></span>
      </button>

      {/* Next */}
      <button
        onClick={() => setActive(a => (a + 1) % slides.length)}
        className="carousel-control-next"
        style={{
          position: 'absolute', top: '50%', right: 15,
          transform: 'translateY(-50%)', zIndex: 10,
          border: 'none', background: 'rgba(255,255,255,0.25)',
          borderRadius: '50%', width: 50, height: 50
        }}
      >
        <span className="carousel-control-next-icon"></span>
      </button>

      {/* Dot indicators */}
      <div style={{
        position: 'absolute', bottom: 16, left: '50%',
        transform: 'translateX(-50%)', display: 'flex', gap: 8, zIndex: 10
      }}>
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            style={{
              width: i === active ? 24 : 8, height: 8,
              borderRadius: 4,
              background: i === active ? '#fff' : 'rgba(255,255,255,0.5)',
              border: 'none', cursor: 'pointer',
              transition: 'all 0.3s', padding: 0
            }}
          />
        ))}
      </div>
    </div>
  )
}