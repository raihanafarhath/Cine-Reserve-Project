// One card per unique movie playing at the theatre on the selected date.
// Shows: poster thumbnail · movie name · language/ageRating/duration meta
//        · screen name · min price · time-slot buttons (time + price each)

export default function TheatreShowCard({
  group,           // { movieId, movieName, language, ageRating, durationMinutes,
                   //   posterUrl, screenName, minPrice, shows[] }
  user,            // null = guest
  formatTime,      // fn("HH:MM:SS") → "10:00 AM"
  formatDuration,  // fn(mins) → "2h 22m"
  onSlotClick,     // fn(show) — navigate to booking
  onLoginRequired  // fn() — open login modal for guests
}) {
  const {
    movieName,
    language,
    ageRating,
    durationMinutes,
    posterUrl,
    screenName,
    minPrice,
    shows
  } = group

  // Sort slots chronologically
  const sorted = [...shows].sort((a, b) =>
    (a.startTime || '').localeCompare(b.startTime || '')
  )

  // "Tamil | U/A | 2h 22m"
  const metaParts = [
    language,
    ageRating,
    durationMinutes ? formatDuration(durationMinutes) : null
  ].filter(Boolean)

  function handleSlot(show) {
    if (!user) { onLoginRequired(); return }
    onSlotClick(show)
  }

  return (
    <div className="theatre-show-card">
      <div className="row align-items-center">

        {/* ── Left: movie info ── */}
        <div className="col-md-3 mb-3 mb-md-0">
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>

            {/* Poster — hidden gracefully if missing or broken */}
            {posterUrl && (
              <img
                src={posterUrl}
                alt={movieName}
                onError={e => { e.target.style.display = 'none' }}
                style={{
                  width: 52, height: 70,
                  objectFit: 'cover',
                  borderRadius: 6,
                  flexShrink: 0,
                  border: '1px solid rgba(27,42,74,0.12)'
                }}
              />
            )}

            <div>
              <h6 className="theatre-show-name">
                {(movieName || '').toUpperCase()}
              </h6>

              {metaParts.length > 0 && (
                <p className="theatre-show-addr">
                  {metaParts.join(' | ')}
                </p>
              )}

              {screenName && (
                <p className="theatre-show-addr" style={{ marginTop: 2 }}>
                  <i className="bi bi-display me-1" style={{ fontSize: '0.72rem' }}></i>
                  {screenName}
                </p>
              )}

              {minPrice > 0 && (
                <p style={{
                  color: '#1b2a4a', fontSize: '0.78rem',
                  fontWeight: 600, margin: '4px 0 0'
                }}>
                  From ₹{minPrice}
                </p>
              )}
            </div>

          </div>
        </div>

        {/* ── Right: time slot buttons ── */}
        <div className="col-md-9">
          <div className="time-slots">
            {sorted.map(show => (
              <button
                key={show.showId}
                className="time-slot-btn"
                onClick={() => handleSlot(show)}
                title={`Screen: ${show.screenName} · ₹${show.basePrice}`}
              >
                {formatTime(show.startTime)}
                <span style={{
                  fontSize: '0.7rem',
                  opacity: 0.75,
                  marginLeft: 5,
                  fontWeight: 400
                }}>
                  ₹{show.basePrice}
                </span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </div>
  )
}