import { useMemo, useEffect, useState } from 'react'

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
  const [screens, setScreens] = useState([])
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
    if (!selectedTheatre) {
      setScreens([])
      return
    }

    setLoadingScreens(true)
    fetchScreens(selectedTheatre).then(list => {
      setScreens(list)
      setLoadingScreens(false)
    })
  }, [selectedTheatre, fetchScreens])

  /* ── HANDLERS ── */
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
      {/* MOVIE */}
      <div className="cascade-row" style={{ marginBottom: 10 }}>
        <div className="cascade-title">Movie</div>
        <div className="form-group">
          <select
            className={`fctl${errors.movieId ? ' err' : ''}`}
            value={selectedMovie || ''}
            onChange={e => onMovieChange(e.target.value ? Number(e.target.value) : '')}
            disabled={disabled}
          >
            <option value="">— Select Movie —</option>
            {movies.map(m => (
              <option key={m.movieId} value={m.movieId}>
                {m.movieName} ({m.language}) — {m.status}
              </option>
            ))}
          </select>
          {errors.movieId && <span className="ferr show">{errors.movieId}</span>}
        </div>
      </div>

      {/* VENUE */}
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
                <option key={c.cityId} value={c.cityId}>
                  {c.cityName}
                </option>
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
                <option key={t.theatreId} value={t.theatreId}>
                  {t.theatreName}
                </option>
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