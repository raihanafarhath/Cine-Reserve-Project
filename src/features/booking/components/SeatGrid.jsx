// SeatGrid
// Renders seat rows from real API data (SeatMapResponseDTO.seats[])
// Each seat: { showSeatId, seatId, seatNumber, seatType, seatStatus, price }
//
// seatStatus values: AVAILABLE | LOCKED | BOOKED
// seatType   values: REGULAR   | PREMIUM | VIP

const ZONE_CONFIG = {
  VIP:     { label: 'VIP',     color: '#9b59b6' },
  PREMIUM: { label: 'Premium', color: '#e67e22' },
  REGULAR: { label: 'Regular', color: '#1b2a4a' },
}

function getRow(seatNumber) {
  return seatNumber?.match(/^[A-Za-z]+/)?.[0]?.toUpperCase() || '?'
}
function getCol(seatNumber) {
  return parseInt(seatNumber?.match(/\d+$/)?.[0] || '0', 10)
}

export default function SeatGrid({ seats, selectedIds, onToggle }) {
  if (!seats || seats.length === 0) return null

  // ── Group by row ───────────────────────────────────────────────────────────
  const rowMap = {}
  seats.forEach(seat => {
    const row = getRow(seat.seatNumber)
    if (!rowMap[row]) rowMap[row] = []
    rowMap[row].push(seat)
  })

  const sortedRows = Object.keys(rowMap).sort()
  sortedRows.forEach(row => {
    rowMap[row].sort((a, b) => getCol(a.seatNumber) - getCol(b.seatNumber))
  })

  // ── Find max columns across all rows (for consistent grid width) ───────────
  const maxCols = Math.max(...sortedRows.map(r => rowMap[r].length))

  // ── Aisle: split seats into left / right halves ────────────────────────────
  // For even columns split evenly; for odd, left gets one more
  const leftCount  = Math.ceil(maxCols / 2)
  // We insert a visual gap between col leftCount and leftCount+1

  // ── Zone boundaries ────────────────────────────────────────────────────────
  const rowZones = {}
  sortedRows.forEach(row => { rowZones[row] = rowMap[row][0].seatType })

  let lastZone = null

  return (
    <div className="seat-grid">
      {sortedRows.map(row => {
        const zoneName  = rowZones[row]
        const zoneConf  = ZONE_CONFIG[zoneName] || ZONE_CONFIG.REGULAR
        const showDivider = zoneName !== lastZone
        if (showDivider) lastZone = zoneName

        const rowSeats   = rowMap[row]
        const zonePrice  = rowSeats[0].price

        // Pad short rows with nulls so columns always align
        const padded = [...rowSeats]
        while (padded.length < maxCols) padded.push(null)

        const leftSeats  = padded.slice(0, leftCount)
        const rightSeats = padded.slice(leftCount)

        return (
          <div key={row}>
            {/* Zone divider */}
            {showDivider && (
              <div className="zone-divider">
                <span className="zone-divider-label" style={{ color: zoneConf.color }}>
                  {zoneConf.label} — ₹{zonePrice} / seat
                </span>
                <span className="zone-divider-line" />
              </div>
            )}

            {/* Seat row */}
            <div className="seat-row">
              <span className="row-label">{row}</span>

              {/* Left block */}
              <div className="seat-block">
                {leftSeats.map((seat, i) =>
                  seat ? (
                    <SeatCell
                      key={seat.showSeatId}
                      seat={seat}
                      zoneConf={zoneConf}
                      isSelected={selectedIds.has(seat.showSeatId)}
                      onToggle={onToggle}
                    />
                  ) : (
                    <div key={`pad-l-${i}`} className="seat seat-phantom" />
                  )
                )}
              </div>

              {/* Aisle gap */}
              <div className="seat-aisle" />

              {/* Right block */}
              <div className="seat-block">
                {rightSeats.map((seat, i) =>
                  seat ? (
                    <SeatCell
                      key={seat.showSeatId}
                      seat={seat}
                      zoneConf={zoneConf}
                      isSelected={selectedIds.has(seat.showSeatId)}
                      onToggle={onToggle}
                    />
                  ) : (
                    <div key={`pad-r-${i}`} className="seat seat-phantom" />
                  )
                )}
              </div>

              <span className="row-label">{row}</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// ── Extracted seat cell ────────────────────────────────────────────────────────
function SeatCell({ seat, zoneConf, isSelected, onToggle }) {
  const isBooked = seat.seatStatus === 'BOOKED' || seat.seatStatus === 'LOCKED'

  let cls = 'seat'
  if (isBooked)        cls += ' booked'
  else if (isSelected) cls += ' selected'

  return (
    <div
      className={cls}
      title={
        isBooked
          ? `${seat.seatNumber} — ${seat.seatStatus}`
          : `${seat.seatNumber} — ${zoneConf.label} ₹${seat.price}`
      }
      onClick={() => { if (!isBooked) onToggle(seat) }}
    />
  )
}