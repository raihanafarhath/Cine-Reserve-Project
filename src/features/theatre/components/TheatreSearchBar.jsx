import { useState } from 'react'

export default function TheatreSearchBar({ theatres = [], onFilter }) {
  const [query, setQuery] = useState('')

  function handleChange(e) {
    const q = e.target.value
    setQuery(q)

    if (!q.trim()) {
      onFilter(theatres)
      return
    }

    const lower = q.toLowerCase()
    const matches = theatres.filter(t =>
      (t.theatreName || '').toLowerCase().includes(lower) ||
      (t.area || '').toLowerCase().includes(lower) ||
      (t.street || '').toLowerCase().includes(lower)
    )
    onFilter(matches)
  }

  return (
    <div className="position-relative" style={{ minWidth: 240 }}>
      <div className="input-group">
        <span className="search-type-label d-flex align-items-center px-2" style={{ color: '#ffffff' }}>
          Theatres
        </span>
        <input
          type="text"
          className="form-control search-input"
          placeholder="Search theatres…"
          value={query}
          onChange={handleChange}
          autoComplete="off"
        />
      </div>
    </div>
  )
}