

const SEAT_TYPES = [
  { key: 'REGULAR',   label: 'Regular',   icon: '🪑', color: '#6c757d' },
  { key: 'PREMIUM',     label: 'Premium',     icon: '⭐', color: '#d4870a' },
  { key: 'VIP', label: 'VIP', icon: '💎', color: '#117a8b' },
]

export default function SeatPricingGrid({ pricing = {}, onChange, errors = {}, basePrice, required = false }) {
  return (
    <div style={{ marginTop: 4 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <label className="flabel" style={{ margin: 0 }}>
          Seat Pricing (₹)
          {required && <span style={{ color: 'var(--red)', marginLeft: 3 }}>*</span>}
        </label>
        {basePrice > 0 && (
          <span style={{ fontSize: '.7rem', color: 'var(--muted)' }}>
            Base price: ₹{basePrice}
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        {SEAT_TYPES.map(({ key, label, icon, color }) => (
          <div className="form-group" key={key}>
            <label className="flabel" style={{ color }}>
              {icon} {label}
              {required && <span style={{ color: 'var(--red)', marginLeft: 2 }}>*</span>}
            </label>
            <div style={{ position: 'relative' }}>
              <span style={{
                position: 'absolute', left: 10, top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--muted)', fontSize: '.82rem', pointerEvents: 'none',
              }}>₹</span>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder={required ? 'Required' : '0.00'}
                className={`fctl${errors[key] ? ' err' : ''}`}
                style={{ paddingLeft: 24 }}
                value={pricing[key] ?? ''}
                onChange={e => onChange(key, e.target.value)}
              />
            </div>
            {errors[key] && <span className="ferr show">{errors[key]}</span>}
          </div>
        ))}
      </div>

      {!required && (
        <span className="fhint" style={{ marginTop: 4, display: 'block' }}>
          Leave blank to keep existing prices.
        </span>
      )}
    </div>
  )
}