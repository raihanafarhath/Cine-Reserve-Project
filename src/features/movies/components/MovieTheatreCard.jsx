export default function MovieTheatreCard({
  theatreName,
  theatreAddress,
  screenName,
  minPrice,
  shows,
  formatTime,
  onSlotClick
}) {
  const sorted = [...shows].sort((a, b) =>
    (a.startTime || '').localeCompare(b.startTime || '')
  )

  // Check if a show's date+time has already passed
  function isPast(show) {
    if (!show.showDate || !show.startTime) return false
    const showDateTime = new Date(`${show.showDate}T${show.startTime}`)
    return new Date() > showDateTime
  }

  return (
    <div className="theatre-show-card">
      <div className="row align-items-center">

        {/* ── Left: theatre info ── */}
        <div className="col-md-3 mb-3 mb-md-0">
          <h6 className="theatre-show-name">
            {(theatreName || '').toUpperCase()}
          </h6>

          {theatreAddress && (
            <p className="theatre-show-addr">
              <i className="bi bi-geo-alt me-1" style={{ fontSize: '0.72rem' }}></i>
              {theatreAddress}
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
              fontWeight: 600, margin: '5px 0 0'
            }}>
              From ₹{minPrice}
            </p>
          )}
        </div>

        {/* ── Right: time slot buttons ── */}
        <div className="col-md-9">
          <div className="time-slots">
            {sorted.map(show => {
              const past = isPast(show)
              return (
                <button
                  key={show.showId}
                  className={`time-slot-btn ${past ? 'time-slot-past' : ''}`}
                  onClick={() => !past && onSlotClick(show)}
                  disabled={past}
                  title={past ? 'Show has already started' : `${screenName} · ₹${show.basePrice}`}
                >
                  {formatTime(show.startTime)}
                  <span style={{
                    fontSize: '0.7rem',
                    opacity: 0.75,
                    marginLeft: 5,
                    fontWeight: 400
                  }}>
                    {past ? 'Started' : `₹${show.basePrice}`}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}