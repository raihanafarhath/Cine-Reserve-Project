/**
 * Props:
 *   entries — Array of RevenueEntry from backend:
 *     { paymentId, amount, paymentMode, paymentTime, movieName, customerName }
 *   loading — boolean
 */
export default function AdminRevenueChart({ entries = [], loading }) {
  if (loading) {
    return (
      <div className="rev-chart-wrap sc">
        <div className="sc-head">
          <div className="sc-title">Revenue Overview</div>
        </div>
        <div className="bar-chart" style={{ alignItems: 'flex-end', gap: 8, height: 120 }}>
          {[60, 40, 80, 55, 90, 45, 70, 50].map((h, i) => (
            <div key={i} className="bar-col" style={{ flex: 1 }}>
              <div style={{
                width: '100%', height: h,
                background: '#e8e3dc', borderRadius: '4px 4px 0 0',
              }} />
              <div style={{ width: 24, height: 8, background: '#e8e3dc', borderRadius: 4, marginTop: 4 }} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!entries || entries.length === 0) {
    return (
      <div className="rev-chart-wrap sc">
        <div className="sc-head">
          <div className="sc-title">Revenue Overview (Last 8 Payments)</div>
        </div>
        <div className="empty">
          <i className="bi bi-bar-chart-line"></i>
          <p>No payment data available</p>
        </div>
      </div>
    )
  }

  const last8  = entries.slice(-8)
  const maxAmt = Math.max(...last8.map(e => e.amount), 1)
  const total  = entries.reduce((s, e) => s + e.amount, 0)

  function formatDate(dtStr) {
    if (!dtStr) return ''
    const d = new Date(dtStr)
    return isNaN(d) ? dtStr : `${d.getDate()}/${d.getMonth() + 1}`
  }

  return (
    <div className="rev-chart-wrap sc">
      <div className="sc-head">
        <div className="sc-title">Revenue Overview (Last 8 Payments)</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ fontSize: '.72rem', color: 'var(--muted)' }}>
            Total shown:{' '}
            <strong style={{ color: 'var(--navy)', fontFamily: "'DM Mono',monospace" }}>
              ₹{total.toLocaleString('en-IN')}
            </strong>
          </span>
        </div>
      </div>

      <div className="bar-chart">
        {last8.map((entry) => {
          const heightPx = Math.round((entry.amount / maxAmt) * 100)
          return (
            <div
              key={entry.paymentId}
              className="bar-col"
              title={`${entry.movieName || ''} — ${entry.customerName || ''}\n₹${entry.amount} (${entry.paymentMode || ''})`}
              style={{ cursor: 'default' }}
            >
              <div className="bar-val">₹{entry.amount.toLocaleString('en-IN')}</div>
              <div
                className="bar-fill"
                style={{ height: Math.max(heightPx, 4) }}
              />
              <div className="bar-label">
                {entry.movieName
                  ? entry.movieName.length > 6
                    ? entry.movieName.slice(0, 6) + '…'
                    : entry.movieName
                  : `P${entry.paymentId}`}
              </div>
            </div>
          )
        })}
      </div>

      {/* Legend */}
      <div style={{
        display: 'flex', gap: 16, marginTop: 14,
        flexWrap: 'wrap', borderTop: '1px solid var(--border)', paddingTop: 12,
      }}>
        {last8.map((entry) => (
          <div key={entry.paymentId} style={{ fontSize: '.68rem', color: 'var(--muted)' }}>
            <span style={{ fontFamily: "'DM Mono',monospace", color: 'var(--navy)', fontWeight: 700 }}>
              P{entry.paymentId}
            </span>{' '}
            {entry.customerName || ''}
            {entry.paymentTime && (
              <span style={{ marginLeft: 4, opacity: .6 }}>
                {formatDate(entry.paymentTime)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}