import { useMemo, useEffect, useState, useRef } from 'react'

/* ── Searchable Movie Dropdown ─────────────────────────────────────────────
   Replaces the plain <select> for movie only.
   Clicking opens a panel with a search box + scrollable list.
   Clicking outside or pressing Escape closes it.
   Selecting an option fires onMovieChange and closes the panel.
──────────────────────────────────────────────────────────────────────────── */
function MovieSearchSelect({ movies, value, onChange, error, disabled }) {
  const [open,   setOpen]   = useState(false)
  const [query,  setQuery]  = useState('')
  const wrapRef  = useRef(null)
  const inputRef = useRef(null)

  // label shown in the trigger button
  const selected = movies.find(m => m.movieId === value)
  const triggerLabel = selected
    ? `${selected.movieName} (${selected.language})`
    : '— Select Movie —'

  // filtered list
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return movies
    return movies.filter(m =>
      m.movieName.toLowerCase().includes(q) ||
      m.language.toLowerCase().includes(q)
    )
  }, [movies, query])

  // close on outside click or Escape
  useEffect(() => {
    if (!open) return
    function handleClick(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    function handleKey(e) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    document.addEventListener('keydown',   handleKey)
    return () => {
      document.removeEventListener('mousedown', handleClick)
      document.removeEventListener('keydown',   handleKey)
    }
  }, [open])

  // focus search box when panel opens
  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 30)
    }
  }, [open])

  function handleSelect(movieId) {
    onChange(movieId)
    setOpen(false)
    setQuery('')
  }

  function handleClear(e) {
    e.stopPropagation()
    onChange('')
    setOpen(false)
    setQuery('')
  }

  const statusColor = { NOW_SHOWING: 'var(--green)', UPCOMING: '#f59e0b' }

  return (
    <div ref={wrapRef} style={{ position: 'relative' }}>

      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setOpen(v => !v)}
        style={{
          width: '100%',
          textAlign: 'left',
          padding: '8px 36px 8px 10px',
          background: 'var(--beige)',
          border: `1.5px solid ${error ? 'var(--red)' : open ? 'var(--navy)' : 'var(--border)'}`,
          borderRadius: 7,
          fontSize: '.85rem',
          color: selected ? 'var(--text)' : 'var(--muted)',
          cursor: disabled ? 'not-allowed' : 'pointer',
          position: 'relative',
          transition: 'border-color .15s',
          fontFamily: 'inherit',
          lineHeight: '1.4',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {triggerLabel}

        {/* right-side icons */}
        <span style={{
          position: 'absolute', right: 8, top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex', alignItems: 'center', gap: 4,
          pointerEvents: selected ? 'auto' : 'none',
        }}>
          {selected && (
            <span
              onClick={handleClear}
              title="Clear"
              style={{
                cursor: 'pointer', color: 'var(--muted)',
                fontSize: '.75rem', lineHeight: 1,
                pointerEvents: 'auto',
              }}
            >
              <i className="bi bi-x-circle-fill"></i>
            </span>
          )}
          <i
            className={`bi bi-chevron-${open ? 'up' : 'down'}`}
            style={{ fontSize: '.7rem', color: 'var(--muted)' }}
          ></i>
        </span>
      </button>

      {/* Dropdown panel */}
      {open && (
        <div style={{
          position: 'absolute',
          top: 'calc(100% + 4px)',
          left: 0, right: 0,
          background: '#fff',
          border: '1.5px solid var(--navy)',
          borderRadius: 8,
          boxShadow: '0 8px 24px rgba(0,0,0,.13)',
          zIndex: 9999,
          overflow: 'hidden',
        }}>

          {/* Search input */}
          <div style={{
            padding: '8px 10px',
            borderBottom: '1px solid var(--border)',
            background: 'var(--beige)',
          }}>
            <div style={{ position: 'relative' }}>
              <i className="bi bi-search" style={{
                position: 'absolute', left: 8,
                top: '50%', transform: 'translateY(-50%)',
                fontSize: '.75rem', color: 'var(--muted)',
              }}></i>
              <input
                ref={inputRef}
                type="text"
                placeholder="Search by name or language…"
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 8px 6px 26px',
                  border: '1px solid var(--border)',
                  borderRadius: 6,
                  fontSize: '.82rem',
                  background: '#fff',
                  outline: 'none',
                  fontFamily: 'inherit',
                  boxSizing: 'border-box',
                }}
              />
            </div>
          </div>

          {/* Movie list */}
          <div style={{ maxHeight: 220, overflowY: 'auto' }}>
            {filtered.length === 0 ? (
              <div style={{
                padding: '14px 12px', textAlign: 'center',
                color: 'var(--muted)', fontSize: '.82rem',
              }}>
                No movies match "{query}"
              </div>
            ) : (
              filtered.map(m => {
                const isSelected = m.movieId === value
                return (
                  <div
                    key={m.movieId}
                    onClick={() => handleSelect(m.movieId)}
                    style={{
                      padding: '9px 12px',
                      cursor: 'pointer',
                      background: isSelected ? 'rgba(var(--navy-rgb, 15,23,42),.06)' : 'transparent',
                      borderBottom: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      transition: 'background .1s',
                    }}
                    onMouseEnter={e => {
                      if (!isSelected) e.currentTarget.style.background = 'var(--beige)'
                    }}
                    onMouseLeave={e => {
                      if (!isSelected) e.currentTarget.style.background = 'transparent'
                    }}
                  >
                    {/* left: name + language */}
                    <div>
                      <div style={{
                        fontSize: '.84rem', fontWeight: isSelected ? 700 : 500,
                        color: 'var(--text)', lineHeight: 1.3,
                      }}>
                        {m.movieName}
                      </div>
                      <div style={{ fontSize: '.72rem', color: 'var(--muted)', marginTop: 2 }}>
                        {m.language}
                      </div>
                    </div>

                    {/* right: status badge + checkmark */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <span style={{
                        fontSize: '.65rem', fontWeight: 600,
                        padding: '2px 6px', borderRadius: 10,
                        background: statusColor[m.status] + '22',
                        color: statusColor[m.status] ?? 'var(--muted)',
                        whiteSpace: 'nowrap',
                      }}>
                        {m.status === 'NOW_SHOWING' ? 'Now Showing' : 'Upcoming'}
                      </span>
                      {isSelected && (
                        <i className="bi bi-check2" style={{
                          color: 'var(--navy)', fontSize: '.8rem',
                        }}></i>
                      )}
                    </div>
                  </div>
                )
              })
            )}
          </div>

          {/* Footer count */}
          <div style={{
            padding: '5px 10px',
            fontSize: '.7rem',
            color: 'var(--muted)',
            borderTop: '1px solid var(--border)',
            background: 'var(--beige)',
            textAlign: 'right',
          }}>
            {filtered.length} of {movies.length} movies
          </div>
        </div>
      )}

      {error && <span className="ferr show">{error}</span>}
    </div>
  )
}

/* ── Main Component ─────────────────────────────────────────────────────── */
export default function ShowVenueCascade({
  movies = [],
  theatres = [],
  fetchScreens,

  selectedMovie,
  selectedState,
  selectedCity,
  selectedTheatre,
  selectedScreen,

  onMovieChange,
  onStateChange,
  onCityChange,
  onTheatreChange,
  onScreenChange,

  errors = {},
  disabled = false,
}) {
  const [screens,        setScreens]        = useState([])
  const [loadingScreens, setLoadingScreens] = useState(false)

  /* ── STATES ── */
  const states = useMemo(() =>
    [...new Set(theatres.map(t => t.state).filter(Boolean))].sort()
  , [theatres])

  /* ── CITIES ── */
  const citiesForState = useMemo(() =>
    selectedState
      ? [...new Map(
          theatres
            .filter(t => t.state === selectedState)
            .map(t => [t.cityId, { cityId: t.cityId, cityName: t.cityName }])
        ).values()].sort((a, b) => a.cityName.localeCompare(b.cityName))
      : []
  , [theatres, selectedState])

  /* ── THEATRES ── */
  const theatresForCity = useMemo(() =>
    selectedCity
      ? theatres.filter(t => t.cityId === Number(selectedCity))
      : []
  , [theatres, selectedCity])

  /* ── LOAD SCREENS ── */
  useEffect(() => {
    if (!selectedTheatre) { setScreens([]); return }
    setLoadingScreens(true)
    fetchScreens(selectedTheatre).then(list => {
      setScreens(list)
      setLoadingScreens(false)
    })
  }, [selectedTheatre, fetchScreens])

  /* ── HANDLERS (unchanged) ── */
  function handleStateChange(e) {
    const val = e.target.value
    onStateChange(val)
    onCityChange('')
    onTheatreChange('')
    onScreenChange('', null)
  }

  function handleCityChange(e) {
    const val = e.target.value ? Number(e.target.value) : ''
    onCityChange(val)
    onTheatreChange('')
    onScreenChange('', null)
  }

  function handleTheatreChange(e) {
    const id = e.target.value ? Number(e.target.value) : ''
    onTheatreChange(id)
    onScreenChange('', null)
  }

  function handleScreenChange(e) {
    const id  = e.target.value ? Number(e.target.value) : ''
    const obj = screens.find(s => s.screenId === id) || null
    onScreenChange(id, obj)
  }

  return (
    <>
      {/* MOVIE — searchable dropdown */}
      <div className="cascade-row" style={{ marginBottom: 10 }}>
        <div className="cascade-title">Movie</div>
        <div className="form-group">
          <MovieSearchSelect
            movies={movies}
            value={selectedMovie || ''}
            onChange={id => onMovieChange(id)}
            error={errors.movieId}
            disabled={disabled}
          />
        </div>
      </div>

      {/* VENUE — all unchanged */}
      <div className="cascade-row">
        <div className="cascade-title">Venue</div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: 10 }}>

          {/* STATE */}
          <div className="form-group">
            <label className="flabel">State</label>
            <select
              className="fctl"
              value={selectedState || ''}
              onChange={handleStateChange}
              disabled={disabled}
            >
              <option value="">— State —</option>
              {states.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>

          {/* CITY */}
          <div className="form-group">
            <label className="flabel">City</label>
            <select
              className="fctl"
              value={selectedCity || ''}
              onChange={handleCityChange}
              disabled={disabled || !selectedState}
            >
              <option value="">— City —</option>
              {citiesForState.map(c => (
                <option key={c.cityId} value={c.cityId}>{c.cityName}</option>
              ))}
            </select>
            {!selectedState && <span className="fhint">Select state first</span>}
          </div>

          {/* THEATRE */}
          <div className="form-group">
            <label className="flabel">Theatre</label>
            <select
              className="fctl"
              value={selectedTheatre || ''}
              onChange={handleTheatreChange}
              disabled={disabled || !selectedCity}
            >
              <option value="">— Theatre —</option>
              {theatresForCity.map(t => (
                <option key={t.theatreId} value={t.theatreId}>{t.theatreName}</option>
              ))}
            </select>
            {!selectedCity && <span className="fhint">Select city first</span>}
          </div>

          {/* SCREEN */}
          <div className="form-group">
            <label className="flabel">Screen</label>
            <select
              className={`fctl${errors.screenId ? ' err' : ''}`}
              value={selectedScreen || ''}
              onChange={handleScreenChange}
              disabled={disabled || !selectedTheatre || loadingScreens}
            >
              <option value="">
                {loadingScreens ? 'Loading…' : '— Screen —'}
              </option>
              {screens.map(s => (
                <option key={s.screenId} value={s.screenId}>
                  {s.screenName} ({s.totalSeats} seats)
                </option>
              ))}
            </select>
            {errors.screenId && <span className="ferr show">{errors.screenId}</span>}
            {!selectedTheatre && !errors.screenId && (
              <span className="fhint">Select theatre first</span>
            )}
          </div>

        </div>
      </div>
    </>
  )
}