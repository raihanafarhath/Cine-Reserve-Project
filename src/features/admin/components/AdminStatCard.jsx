/**
 * Props:
 *   icon      — Bootstrap icon class e.g. "bi-building"
 *   label     — Card label text
 *   value     — Main value to display (string | number)
 *   sub       — Sub-label below value
 *   onClick   — Click handler
 *   loading   — Show skeleton if true
 */
export default function AdminStatCard({ icon, label, value, sub, onClick, loading }) {
  if (loading) {
    return (
      <div className="stat" style={{ cursor: 'default' }}>
        <div style={{
          width: 28, height: 28, borderRadius: 6,
          background: '#e8e3dc', marginBottom: 10,
        }} />
        <div style={{ width: '60%', height: 10, background: '#e8e3dc', borderRadius: 4, marginBottom: 12 }} />
        <div style={{ width: '40%', height: 28, background: '#e8e3dc', borderRadius: 4, marginBottom: 8 }} />
        <div style={{ width: '50%', height: 9, background: '#e8e3dc', borderRadius: 4 }} />
      </div>
    )
  }

  return (
    <div className="stat" onClick={onClick} style={{ cursor: onClick ? 'pointer' : 'default' }}>
      <div className="stat-icon">
        <i className={`bi ${icon}`}></i>
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-val">{value ?? '—'}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}