import { useMemo, useState, useEffect } from 'react'

export default function CascadeLocationSelector({
  cities = [],
  selectedCity,
  onCityChange,
  error,
  disabled = false,
}) {
  const [stateValue, setStateValue] = useState('')

  const states = useMemo(() =>
    [...new Set(cities.map(c => c.state))].sort()
  , [cities])

  useEffect(() => {
    if (!selectedCity) return
    const found = cities.find(c => c.cityId === Number(selectedCity))
    if (found) setStateValue(found.state)
  }, [selectedCity, cities])

  const citiesForState = useMemo(() =>
    stateValue ? cities.filter(c => c.state === stateValue) : []
  , [cities, stateValue])

  function handleStateChange(e) {
    const val = e.target.value
    setStateValue(val)
    onCityChange('')
  }

  function handleCityChange(e) {
    const val = e.target.value
    onCityChange(val ? Number(val) : '')
  }

  return (
    <div className="cascade-row">
      <div className="cascade-title">Location</div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>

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
            className={`fctl${error ? ' err' : ''}`}
            value={selectedCity || ''}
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
          {error && <span className="ferr show">{error}</span>}
          {!stateValue && (
            <span className="fhint">Select a state first</span>
          )}
        </div>

      </div>
    </div>
  )
}