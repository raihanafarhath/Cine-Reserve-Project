// SeatSummaryPanel
// Right column: shows selection summary when seats are chosen,
// placeholder when none selected. "Book & Pay" triggers seat hold API.

export default function SeatSummaryPanel({
  selectedSeats,   // Array of SeatRowResponseDTO objects that are selected
  onProceed,       // fn() — called when user clicks Book & Pay
  holding,         // bool — API hold in progress
  holdError        // string | null — error from hold API
}) {
  if (selectedSeats.length === 0) {
    return (
      <div className="selected-summary mb-3" style={{ textAlign: 'center' }}>
        <i
          className="bi bi-cursor-fill"
          style={{ fontSize: '1.8rem', color: '#6b6560', display: 'block', marginBottom: 8 }}
        ></i>
        <p style={{ color: '#6b6560', fontSize: '0.82rem', margin: 0 }}>
          Select seats from the grid to see your summary here
        </p>
      </div>
    )
  }

  const subtotal = selectedSeats.reduce((sum, s) => sum + s.price, 0)
  const gst      = Math.round(subtotal * 0.18)
  const total    = subtotal + gst

  // Group selected seats by seatType for display
  const typeGroups = {}
  selectedSeats.forEach(s => {
    if (!typeGroups[s.seatType]) typeGroups[s.seatType] = []
    typeGroups[s.seatType].push(s.seatNumber)
  })

  return (
    <div className="selected-summary mb-3">

      <p style={{ color: '#1a1a2e', fontWeight: 700, fontSize: '0.88rem', marginBottom: 10 }}>
        <i className="bi bi-ticket-perforated me-2"></i>Your Selection
      </p>

      {/* Seats grouped by type */}
      <div className="summary-row" style={{ alignItems: 'flex-start' }}>
        <span style={{ color: '#6b6560', fontSize: '0.83rem', flexShrink: 0 }}>
          Selected Seats
        </span>
        <span style={{
          color: '#1b2a4a', fontWeight: 700, fontSize: '0.82rem',
          textAlign: 'right', flex: 1, paddingLeft: 8
        }}>
          {Object.entries(typeGroups).map(([type, nums]) => (
            <span key={type} style={{ display: 'block' }}>
              {nums.join(', ')}&nbsp;
              <span style={{ fontSize: '0.7rem', color: '#6b6560', fontWeight: 400 }}>
                [{type}]
              </span>
            </span>
          ))}
        </span>
      </div>

      <div className="summary-row mt-1">
        <span style={{ color: '#6b6560', fontSize: '0.83rem' }}>Tickets</span>
        <span style={{ color: '#1b2a4a', fontWeight: 700, fontSize: '0.83rem' }}>
          {selectedSeats.length}
        </span>
      </div>

      <div className="summary-row mt-1">
        <span style={{ color: '#6b6560', fontSize: '0.83rem' }}>Subtotal (excl. GST)</span>
        <span style={{ color: '#1b2a4a', fontWeight: 700, fontSize: '0.83rem' }}>
          ₹ {subtotal}
        </span>
      </div>

      <div className="summary-row mt-1">
        <span style={{ color: '#6b6560', fontSize: '0.83rem' }}>GST (18%)</span>
        <span style={{ color: '#1b2a4a', fontWeight: 700, fontSize: '0.83rem' }}>
          ₹ {gst}
        </span>
      </div>

      <hr style={{ borderColor: 'rgba(27,42,74,0.12)', margin: '10px 0' }} />

      <div className="summary-row">
        <span style={{ color: '#1a1a2e', fontSize: '0.88rem', fontWeight: 700 }}>
          Total Payable
        </span>
        <span style={{ color: '#1b2a4a', fontWeight: 800, fontSize: '0.95rem' }}>
          ₹ {total}
        </span>
      </div>

      {/* Hold error */}
      {holdError && (
        <div style={{
          background:   'rgba(220,53,69,0.08)',
          border:       '1px solid rgba(220,53,69,0.3)',
          borderRadius: 6,
          padding:      '8px 12px',
          marginTop:    10,
          color:        '#dc3545',
          fontSize:     '0.8rem'
        }}>
          <i className="bi bi-exclamation-circle me-1"></i>
          {holdError}
        </div>
      )}

      <button
        className="btn btn-warning w-100 mt-3 book-pay-btn"
        onClick={onProceed}
        disabled={holding}
      >
        {holding ? (
          <>
            <span className="spinner-border spinner-border-sm me-2" role="status"></span>
            Holding Seats…
          </>
        ) : (
          'BOOK & PAY'
        )}
      </button>

    </div>
  )
}