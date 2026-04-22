import { useState } from 'react'

const PRICE_OPTIONS = ['Any Price', 'Under ₹150', '₹150 - ₹250', 'Above ₹250']

// dates: Array<{ iso: 'YYYY-MM-DD', label: '20 Apr, Sun' }>
export default function TheatreShowsSidebar({
  dates,
  selectedDate,
  onDateChange,
  priceFilter,
  onPriceChange
}) {
  const [dateOpen,  setDateOpen]  = useState(false)
  const [priceOpen, setPriceOpen] = useState(false)

  const selectedLabel = dates.find(d => d.iso === selectedDate)?.label ?? selectedDate

  function pickDate(iso) {
    onDateChange(iso)
    setDateOpen(false)
  }

  function pickPrice(p) {
    onPriceChange(p)
    setPriceOpen(false)
  }

  return (
    <div className="col-md-3 col-lg-2 sidebar-panel">

      {/* ── Date ── */}
      <div className="filter-group mt-2">
        <label className="filter-label">Select Date</label>

        <div
          className="filter-dropdown"
          onClick={() => { setDateOpen(o => !o); setPriceOpen(false) }}
        >
          <span style={{ flex: 1 }}>{selectedLabel}</span>
          <i className={`bi bi-chevron-${dateOpen ? 'up' : 'down'}`}></i>
        </div>

        {dateOpen && (
          <div className="date-options">
            {dates.map(d => (
              <div
                key={d.iso}
                className="date-option"
                style={d.iso === selectedDate
                  ? { color: '#ffffff', background: '#2e4070' }
                  : {}}
                onClick={() => pickDate(d.iso)}
              >
                {d.label}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Price ── */}
      <div className="filter-group">
        <label className="filter-label">Price Range</label>

        <div
          className="filter-dropdown"
          onClick={() => { setPriceOpen(o => !o); setDateOpen(false) }}
        >
          <span style={{ flex: 1 }}>{priceFilter}</span>
          <i className={`bi bi-chevron-${priceOpen ? 'up' : 'down'}`}></i>
        </div>

        {priceOpen && (
          <div className="date-options">
            {PRICE_OPTIONS.map(p => (
              <div
                key={p}
                className="date-option"
                style={p === priceFilter
                  ? { color: '#ffffff', background: '#2e4070' }
                  : {}}
                onClick={() => pickPrice(p)}
              >
                {p}
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  )
}