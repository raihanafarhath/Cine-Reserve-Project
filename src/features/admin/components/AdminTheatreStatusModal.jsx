import { useEffect, useState } from 'react'

export default function AdminTheatreStatusModal({
  show,
  onClose,
  onConfirm,
  theatre,
  loading = false,
}) {
  const [selected, setSelected] = useState('')

  useEffect(() => {
    if (show && theatre) {
      const next = theatre.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
      setSelected(next)
    }
  }, [show, theatre])

  useEffect(() => {
    document.body.style.overflow = show ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [show])

  function handleBackdrop(e) {
    if (e.target === e.currentTarget) onClose()
  }

  const STATUSES = ['ACTIVE', 'INACTIVE', 'CLOSED']

  const colorMap = {
    ACTIVE:   'var(--green)',
    INACTIVE: 'var(--amber)',
    CLOSED:   'var(--red)',
  }

  return (
    <div className={`overlay${show ? ' show' : ''}`} onClick={handleBackdrop}>
      <div className="adm-modal adm-modal-xs">

        {/* Header */}
        <div className="adm-modal-hd">
          <div className="adm-modal-title">Change Status</div>
          <button className="adm-modal-close" onClick={onClose}>
            <i className="bi bi-x"></i>
          </button>
        </div>

        {/* Body */}
        {theatre && (
          <>
            <p style={{ fontSize: '.84rem', color: 'var(--muted)', marginBottom: 16 }}>
              Update status for{' '}
              <strong style={{ color: 'var(--text)' }}>{theatre.theatreName}</strong>
            </p>

            {/* Current status */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              marginBottom: 16, padding: '8px 12px',
              background: 'var(--beige)', borderRadius: 8,
              fontSize: '.8rem',
            }}>
              <span style={{ color: 'var(--muted)' }}>Current:</span>
              <span style={{ fontWeight: 700, color: colorMap[theatre.status] || 'var(--text)' }}>
                {theatre.status}
              </span>
            </div>

            {/* New status selector */}
            <div className="form-group" style={{ marginBottom: 8 }}>
              <label className="flabel">New Status</label>
              <select
                className="fctl"
                value={selected}
                onChange={e => setSelected(e.target.value)}
              >
                {STATUSES.filter(s => s !== theatre.status).map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            {selected === 'CLOSED' && (
              <p style={{
                fontSize: '.74rem', color: 'var(--red)',
                background: '#fff0f0', borderRadius: 6,
                padding: '8px 10px', marginTop: 8,
              }}>
                ⚠️ Marking as CLOSED is permanent — the theatre will no longer be bookable.
              </p>
            )}
          </>
        )}

        {/* Footer */}
        <div className="adm-modal-ft">
          <button className="btn btn-outline" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            className={`btn ${
              selected === 'CLOSED'   ? 'btn-danger' :
              selected === 'ACTIVE'   ? 'btn-success' :
              'btn-primary'
            }`}
            onClick={() => onConfirm(selected)}
            disabled={loading || !selected}
          >
            {loading && (
              <span
                className="spinner-border spinner-border-sm me-1"
                style={{ width: 13, height: 13, borderWidth: 2 }}
              />
            )}
            Confirm
          </button>
        </div>

      </div>
    </div>
  )
}