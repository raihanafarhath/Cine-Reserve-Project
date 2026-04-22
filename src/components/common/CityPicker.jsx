import { useState } from 'react'
import { useCity } from '../../context/CityContext'

export default function CityPicker({ isOpen, onClose }) {
  const { cities, selectedCity, selectCity, loading } = useCity()
  const [search, setSearch] = useState('')

  // ✅ FIXED FILTER
  const filtered = (cities || []).filter(c => {
    const name = (c?.cityName || '').toLowerCase()
    const state = (c?.state || '').toLowerCase()
    const query = search.toLowerCase()

    return name.includes(query) || state.includes(query)
  })

  // group by state
  const byState = filtered.reduce((acc, c) => {
    const state = c?.state || 'Other'
    if (!acc[state]) acc[state] = []
    acc[state].push(c)
    return acc
  }, {})

  function handleSelect(city) {
    selectCity(city)
    onClose()
  }

  if (!isOpen) return null

  return (
    <>
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background: 'rgba(10,15,30,0.55)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}
        onClick={onClose}
      >
        <div
          style={{
            background: '#fff',
            borderRadius: 16,
            width: '100%',
            maxWidth: 480,
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            boxShadow: '0 8px 40px rgba(27,42,74,0.22)'
          }}
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '18px 20px 14px',
              borderBottom: '1px solid #e8e2db'
            }}
          >
            <span style={{ color: '#1b2a4a', fontWeight: 700, fontSize: '1rem' }}>
              <i className="bi bi-geo-alt-fill me-2"></i>Select Your City
            </span>
            <button
              onClick={onClose}
              style={{
                background: 'none',
                border: 'none',
                color: '#6b6560',
                fontSize: '1rem',
                cursor: 'pointer'
              }}
            >
              <i className="bi bi-x-lg"></i>
            </button>
          </div>

          {/* Search */}
          <div
            style={{
              position: 'relative',
              padding: '14px 20px',
              borderBottom: '1px solid #e8e2db'
            }}
          >
            <i
              className="bi bi-search"
              style={{
                position: 'absolute',
                left: 34,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#6b6560',
                fontSize: '0.85rem'
              }}
            ></i>
            <input
              autoFocus
              type="text"
              placeholder="Search city or state…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%',
                background: '#f7f3ee',
                border: '1px solid #c8bfb5',
                borderRadius: 8,
                padding: '9px 14px 9px 36px',
                color: '#1a1a2e',
                fontSize: '0.88rem',
                outline: 'none'
              }}
            />
          </div>

          {/* List */}
          <div style={{ overflowY: 'auto', padding: '8px 0 16px' }}>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 32 }}>
                <div className="spinner-border spinner-border-sm text-secondary"></div>
                <p style={{ color: '#9a9490', fontSize: '0.85rem', marginTop: 8 }}>
                  Loading cities…
                </p>
              </div>
            ) : Object.keys(byState).length === 0 ? (
              <div
                style={{
                  textAlign: 'center',
                  padding: '32px 20px',
                  color: '#9a9490',
                  fontSize: '0.85rem'
                }}
              >
                {cities.length === 0
                  ? 'No cities available.'
                  : 'No cities match your search.'}
              </div>
            ) : (
              Object.keys(byState)
                .sort()
                .map(state => (
                  <div key={state}>
                    <div
                      style={{
                        padding: '10px 20px 5px',
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        letterSpacing: '1.2px',
                        textTransform: 'uppercase',
                        color: '#9a9490'
                      }}
                    >
                      {state}
                    </div>

                    {byState[state].map(city => {
                      // ✅ FIXED SELECTION
                      const isSel = selectedCity?.cityId === city.cityId

                      return (
                        <div
                          key={city.cityId}  // ✅ FIXED KEY
                          onClick={() => handleSelect(city)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '11px 20px',
                            cursor: 'pointer',
                            background: isSel ? '#f0eee8' : 'transparent',
                            borderLeft: isSel
                              ? '3px solid #1b2a4a'
                              : '3px solid transparent',
                            transition: 'background 0.15s'
                          }}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 8,
                              background: isSel ? '#1b2a4a' : '#e8e2db',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: isSel ? '#fff' : '#1b2a4a',
                              fontSize: '0.85rem'
                            }}
                          >
                            <i className="bi bi-geo-alt-fill"></i>
                          </div>

                          {/* ✅ FIXED NAME */}
                          <span
                            style={{
                              color: isSel ? '#1b2a4a' : '#212529',
                              fontSize: '0.9rem',
                              fontWeight: 500,
                              flex: 1
                            }}
                          >
                            {city.cityName}
                          </span>

                          {isSel && (
                            <i
                              className="bi bi-check2-circle"
                              style={{ color: '#1b2a4a' }}
                            ></i>
                          )}
                        </div>
                      )
                    })}
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </>
  )
}