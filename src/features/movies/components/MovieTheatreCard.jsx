// One card per theatre showing this movie on the selected date.
// Shows: theatre name · address · "From ₹X" · time-slot buttons

export default function MovieTheatreCard({
  theatreName,
  theatreAddress,   // area + city from ShowResponseDTO
  screenName,
  minPrice,
  shows,            // ShowResponseDTO[] for this theatre (already time-filtered)
  formatTime,       // fn("HH:MM:SS") → "10:00 AM"
  onSlotClick       // fn(show) — navigate to booking
}) {
  // Sort chronologically
  const sorted = [...shows].sort((a, b) =>
    (a.startTime || '').localeCompare(b.startTime || '')
  )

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
            {sorted.map(show => (
              <button
                key={show.showId}
                className="time-slot-btn"
                onClick={() => onSlotClick(show)}
                title={`${screenName} · ₹${show.basePrice}`}
              >
                {formatTime(show.startTime)}
                <span style={{
                  fontSize:   '0.7rem',
                  opacity:    0.75,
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