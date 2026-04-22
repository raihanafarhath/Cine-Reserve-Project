/**
 * AdminFilterBar — reusable filter bar for all admin list pages.
 *
 * Props:
 *   filters — Array of filter config objects. Each can be:
 *     { type: 'search', id, placeholder, value, onChange }
 *     { type: 'select', id, value, onChange, options: [{ label, value }] }
 *
 * Example usage:
 *   <AdminFilterBar filters={[
 *     { type: 'search', id: 'q', placeholder: 'Search city…', value: q, onChange: setQ },
 *     { type: 'select', id: 'status', value: status, onChange: setStatus,
 *       options: [{ label: 'All Status', value: '' }, { label: 'Active', value: 'ACTIVE' }] },
 *   ]} />
 */
export default function AdminFilterBar({ filters = [] }) {
  return (
    <div className="fbar">
      {filters.map((f) => {
        if (f.type === 'search') {
          return (
            <div
              key={f.id}
              style={{
                display: 'flex', alignItems: 'center',
                background: 'var(--beige)',
                border: '1px solid var(--border2)',
                borderRadius: 7, overflow: 'hidden',
              }}
            >
              <span style={{ padding: '0 10px', color: 'var(--muted)', fontSize: '.82rem' }}>
                <i className="bi bi-search"></i>
              </span>
              <input
                className="f-input"
                style={{ border: 'none', background: 'transparent', margin: 0 }}
                placeholder={f.placeholder || 'Search…'}
                value={f.value}
                onChange={e => f.onChange(e.target.value)}
              />
            </div>
          )
        }

        if (f.type === 'select') {
          return (
            <select
              key={f.id}
              className="f-select"
              value={f.value}
              onChange={e => f.onChange(e.target.value)}
            >
              {(f.options || []).map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          )
        }

        return null
      })}
    </div>
  )
}