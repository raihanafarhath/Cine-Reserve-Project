// SeatMovieDetail
// Right column: poster + movie name + meta + cancellation note + abort button

export default function SeatMovieDetail({
  movieName,
  posterUrl,
  language,
  ageRating,
  durationMinutes,
  theatreName,
  screenName,
  showDate,
  startTime,
  onAbort
}) {
  // "142" → "2h 22m"
  const duration = durationMinutes
    ? `${Math.floor(durationMinutes / 60)}h ${String(durationMinutes % 60).padStart(2, '0')}m`
    : ''

  // "HH:MM:SS" → "10:00 AM"
  function fmtTime(t) {
    if (!t) return ''
    const [h, m] = t.split(':').map(Number)
    return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
  }

  // "YYYY-MM-DD" → "20 Apr 2026"
  function fmtDate(d) {
    if (!d) return ''
    return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric'
    })
  }

  const metaParts = [language, ageRating, duration].filter(Boolean)

  return (
    <div className="seat-movie-detail-box">

      {posterUrl && (
        <img
          src={posterUrl}
          alt={movieName}
          className="seat-movie-img"
          onError={e => { e.target.style.display = 'none' }}
        />
      )}

      <div className="mt-3">
        <h6 style={{ color: '#1a1a2e', fontWeight: 700, marginBottom: 4 }}>
          {(movieName || '').toUpperCase()}
        </h6>

        {metaParts.length > 0 && (
          <p style={{ color: '#6b6560', fontSize: '0.8rem', marginBottom: 6 }}>
            {metaParts.join(' | ')}
          </p>
        )}

        {theatreName && (
          <p style={{ color: '#6b6560', fontSize: '0.78rem', marginBottom: 3 }}>
            <i className="bi bi-geo-alt me-1"></i>{theatreName}
          </p>
        )}

        {screenName && (
          <p style={{ color: '#6b6560', fontSize: '0.78rem', marginBottom: 3 }}>
            <i className="bi bi-display me-1"></i>{screenName}
          </p>
        )}

        {(showDate || startTime) && (
          <p style={{ color: '#6b6560', fontSize: '0.78rem', marginBottom: 0 }}>
            <i className="bi bi-calendar-event me-1"></i>
            {fmtDate(showDate)}{startTime ? ` · ${fmtTime(startTime)}` : ''}
          </p>
        )}
      </div>

      <hr className="ticket-divider mt-3" />

      <p style={{ color: '#6b6560', fontSize: '0.73rem', textAlign: 'center', marginBottom: 10 }}>
        CANCELLATION AVAILABLE BEFORE 30 MINS OF THE SHOW
      </p>

      <button
        className="btn btn-outline-danger btn-sm w-100 mt-2"
        onClick={onAbort}
      >
        <i className="bi bi-x-circle me-1"></i>ABORT &amp; GO BACK
      </button>

    </div>
  )
}