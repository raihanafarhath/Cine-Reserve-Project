import { useState } from 'react'

const TIME_OPTIONS  = [
  'Any Time',
  'Morning (before 12)',
  'Afternoon (12–4)',
  'Evening (4–8)',
  'Night (after 8)'
]
const PRICE_OPTIONS = ['Any Price', 'Under ₹150', '₹150 - ₹250', 'Above ₹250']

// dates: Array<{ iso: 'YYYY-MM-DD', label: '20 Apr, Sun' }>
export default function MovieShowsSidebar({
  movieName,
  dates,
  selectedDate,
  onDateChange,
  timeFilter,
  onTimeChange,
  priceFilter,
  onPriceChange,
  hasActiveFilter,
  onClearFilters
}) {
  const [dateOpen,  setDateOpen]  = useState(false)
  const [timeOpen,  setTimeOpen]  = useState(false)
  const [priceOpen, setPriceOpen] = useState(false)

  const selectedLabel = dates.find(d => d.iso === selectedDate)?.label ?? selectedDate

  function toggle(which) {
    setDateOpen(which === 'date' ? o => !o : false)
    setTimeOpen(which === 'time' ? o => !o : false)
    setPriceOpen(which === 'price' ? o => !o : false)
  }

  function pickDate(iso)  { onDateChange(iso);   setDateOpen(false)  }
  function pickTime(v)    { onTimeChange(v);      setTimeOpen(false)  }
  function pickPrice(v)   { onPriceChange(v);     setPriceOpen(false) }

  return (
    <div className="col-md-3 col-lg-2 sidebar-panel">

      {/* Movie name */}
      <h6 className="sidebar-title">Theatre details for</h6>
      <p style={{
        color: '#ffffff', fontWeight: 700,
        fontSize: '0.88rem', marginBottom: 10,
        textTransform: 'uppercase', letterSpacing: '0.5px'
      }}>
        {movieName || '—'}
      </p>

      <hr className="sidebar-divider" />

      {/* ── Date ── */}
      <div className="filter-group">
        <label className="filter-label">Select Date</label>
        <div className="filter-dropdown" onClick={() => toggle('date')}>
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
                  ? { color: '#ffffff', background: '#2e4070' } : {}}
                onClick={() => pickDate(d.iso)}
              >
                {d.label}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Preferred Time ── */}
      <div className="filter-group">
        <label className="filter-label">Preferred Time</label>
        <div className="filter-dropdown" onClick={() => toggle('time')}>
          <span style={{ flex: 1 }}>{timeFilter}</span>
          <i className={`bi bi-chevron-${timeOpen ? 'up' : 'down'}`}></i>
        </div>
        {timeOpen && (
          <div className="date-options">
            {TIME_OPTIONS.map(t => (
              <div
                key={t}
                className="date-option"
                style={t === timeFilter
                  ? { color: '#ffffff', background: '#2e4070' } : {}}
                onClick={() => pickTime(t)}
              >
                {t}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Price Range ── */}
      <div className="filter-group">
        <label className="filter-label">Price Range</label>
        <div className="filter-dropdown" onClick={() => toggle('price')}>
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
                  ? { color: '#ffffff', background: '#2e4070' } : {}}
                onClick={() => pickPrice(p)}
              >
                {p}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Clear filters ── */}
      {hasActiveFilter && (
        <>
          <hr className="sidebar-divider" />
          <button
            onClick={onClearFilters}
            style={{
              background:   'none',
              border:       '1px solid rgba(255,255,255,0.25)',
              borderRadius: 8,
              color:        '#8899bb',
              fontSize:     '0.8rem',
              padding:      '7px 12px',
              width:        '100%',
              cursor:       'pointer',
              textAlign:    'left',
              transition:   'all 0.2s'
            }}
            onMouseEnter={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.5)' }}
            onMouseLeave={e => { e.currentTarget.style.color = '#8899bb'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)' }}
          >
            <i className="bi bi-x-circle me-2"></i>Clear Filters
          </button>
        </>
      )}

    </div>
  )
}