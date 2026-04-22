// SeatGrid
// Renders seat rows from real API data (SeatMapResponseDTO.seats[])
// Each seat: { showSeatId, seatId, seatNumber, seatType, seatStatus, price }
//
// seatStatus values: AVAILABLE | LOCKED | BOOKED
// seatType   values: REGULAR   | PREMIUM | VIP

// Zone display config — maps seatType to label + color
const ZONE_CONFIG = {
  VIP:     { label: 'VIP',     color: '#9b59b6' },
  PREMIUM: { label: 'Premium', color: '#e67e22' },
  REGULAR: { label: 'Regular', color: '#1b2a4a' }
}

// Extract row letter from seatNumber e.g. "A1" → "A", "B12" → "B"
function getRow(seatNumber) {
  return seatNumber?.match(/^[A-Za-z]+/)?.[0]?.toUpperCase() || '?'
}

// Extract col number from seatNumber e.g. "A1" → 1, "B12" → 12
function getCol(seatNumber) {
  return parseInt(seatNumber?.match(/\d+$/)?.[0] || '0', 10)
}

export default function SeatGrid({ seats, selectedIds, onToggle }) {
  if (!seats || seats.length === 0) return null

  // ── Group seats by row letter, sorted ──────────────────────────────────────
  const rowMap = {}
  seats.forEach(seat => {
    const row = getRow(seat.seatNumber)
    if (!rowMap[row]) rowMap[row] = []
    rowMap[row].push(seat)
  })

  // Sort rows alphabetically, seats within each row by column number
  const sortedRows = Object.keys(rowMap).sort()
  sortedRows.forEach(row => {
    rowMap[row].sort((a, b) => getCol(a.seatNumber) - getCol(b.seatNumber))
  })

  // ── Find zone boundaries (for dividers) ────────────────────────────────────
  // Determine seatType for each row (use first seat's type)
  const rowZones = {}
  sortedRows.forEach(row => { rowZones[row] = rowMap[row][0].seatType })

  // ── Render ─────────────────────────────────────────────────────────────────
  let lastZone = null

  return (
    <div className="seat-grid">
      {sortedRows.map(row => {
        const zoneName = rowZones[row]
        const zoneConf = ZONE_CONFIG[zoneName] || ZONE_CONFIG.REGULAR
        const showDivider = zoneName !== lastZone
        if (showDivider) lastZone = zoneName

        // Price for this zone (from first seat in row)
        const zonePrice = rowMap[row][0].price

        return (
          <div key={row}>
            {/* Zone divider */}
            {showDivider && (
              <div className="zone-divider">
                <span
                  className="zone-divider-label"
                  style={{ color: zoneConf.color }}
                >
                  {zoneConf.label} — ₹{zonePrice} / seat
                </span>
                <span className="zone-divider-line"></span>
              </div>
            )}

            {/* Seat row */}
            <div className="seat-row">
              <span className="row-label">{row}</span>

              {rowMap[row].map(seat => {
                const status     = seat.seatStatus  // AVAILABLE | LOCKED | BOOKED
                const isBooked   = status === 'BOOKED' || status === 'LOCKED'
                const isSelected = selectedIds.has(seat.showSeatId)

                let seatClass = 'seat'
                if (isBooked)        seatClass += ' booked'
                else if (isSelected) seatClass += ' selected'

                return (
                  <div
                    key={seat.showSeatId}
                    className={seatClass}
                    title={
                      isBooked
                        ? `${seat.seatNumber} — ${status}`
                        : `${seat.seatNumber} — ${zoneConf.label} ₹${seat.price}`
                    }
                    onClick={() => {
                      if (!isBooked) onToggle(seat)
                    }}
                  />
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )
}