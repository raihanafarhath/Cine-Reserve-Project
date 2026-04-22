import { useMemo, useState, useEffect } from 'react'

export default function ScreenCascadeSelector({
  theatres = [],
  cities   = [],
  selectedTheatre,
  onTheatreChange,
  error,
  disabled = false,
}) {
  const [stateValue, setStateValue] = useState('')
  const [cityValue, setCityValue] = useState('')

  const states = useMemo(() =>
    [...new Set(theatres.map(t => t.state).filter(Boolean))].sort()
  , [theatres])

  useEffect(() => {
    if (!selectedTheatre) return
    const found = theatres.find(t => t.theatreId === Number(selectedTheatre))
    if (found) {
      setStateValue(found.state || '')
      setCityValue(found.cityId || '')
    }
  }, [selectedTheatre, theatres])

  const citiesForState = useMemo(() =>
    stateValue
      ? [...new Map(
          theatres
            .filter(t => t.state === stateValue)
            .map(t => [t.cityId, { cityId: t.cityId, cityName: t.cityName }])
        ).values()].sort((a, b) => a.cityName.localeCompare(b.cityName))
      : []
  , [theatres, stateValue])

  const theatresForCity = useMemo(() =>
    cityValue
      ? theatres.filter(t => t.cityId === Number(cityValue))
      : []
  , [theatres, cityValue])

  function handleStateChange(e) {
    const val = e.target.value
    setStateValue(val)
    setCityValue('')
    onTheatreChange('')
  }

  function handleCityChange(e) {
    const val = e.target.value
    setCityValue(val)
    onTheatreChange('')
  }

  function handleTheatreChange(e) {
    const val = e.target.value
    onTheatreChange(val ? Number(val) : '')
  }

  return (
    <div className="cascade-row">
      <div className="cascade-title">Select Location</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>

        <div className="form-group">
          <label className="flabel">State</label>
          <select
            className="fctl"
            value={stateValue}
            onChange={handleStateChange}
            disabled={disabled}
          >
            <option value="">— Select State —</option>
            {states.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="flabel">City</label>
          <select
            className="fctl"
            value={cityValue}
            onChange={handleCityChange}
            disabled={disabled || !stateValue}
          >
            <option value="">— Select City —</option>
            {citiesForState.map(c => (
              <option key={c.cityId} value={c.cityId}>
                {c.cityName}
              </option>
            ))}
          </select>
          {!stateValue && <span className="fhint">Select a state first</span>}
        </div>

        <div className="form-group">
          <label className="flabel">Theatre</label>
          <select
            className={`fctl${error ? ' err' : ''}`}
            value={selectedTheatre || ''}
            onChange={handleTheatreChange}
            disabled={disabled || !cityValue}
          >
            <option value="">— Select Theatre —</option>
            {theatresForCity.map(t => (
              <option key={t.theatreId} value={t.theatreId}>
                {t.theatreName}
              </option>
            ))}
          </select>
          {error && <span className="ferr show">{error}</span>}
          {!cityValue && !error && <span className="fhint">Select a city first</span>}
        </div>

      </div>
    </div>
  )
}