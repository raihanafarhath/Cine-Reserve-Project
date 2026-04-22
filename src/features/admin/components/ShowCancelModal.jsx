import { useEffect, useState } from 'react'

export default function ShowCancelModal({
  show, newStatus, open, onClose, onConfirm, loading = false,
}) {
  const [reason, setReason] = useState('')
  const [error,  setError]  = useState('')

  useEffect(() => {
    if (open) { setReason(''); setError('') }
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  function handleBackdrop(e) {
    if (e.target === e.currentTarget) onClose()
  }

  function handleConfirm() {
    if (newStatus === 'CANCELLED' && !reason.trim()) {
      setError('Cancellation reason is required.')
      return
    }
    onConfirm(newStatus === 'CANCELLED' ? reason.trim() : null)
  }

  const isCancelling = newStatus === 'CANCELLED'

  const title = {
    CANCELLED: 'Cancel Show',
    COMPLETED: 'Mark as Completed',
    SCHEDULED: 'Re-schedule Show',
  }[newStatus] || 'Change Status'

  const icon = {
    CANCELLED: '🚫',
    COMPLETED: '✅',
    SCHEDULED: '📅',
  }[newStatus] || '⚠️'

  return (
    <div className={`overlay${open ? ' show' : ''}`} onClick={handleBackdrop}>
      <div className="adm-modal adm-modal-sm">

        {/* Header */}
        <div className="adm-modal-hd">
          <div className="adm-modal-title">{title}</div>
          <button className="adm-modal-close" onClick={onClose}>
            <i className="bi bi-x"></i>
          </button>
        </div>

        {/* Body */}
        {show && (
          <>
            <div className="confirm-icon">{icon}</div>
            <p style={{ textAlign: 'center', fontSize: '.84rem', color: 'var(--muted)', marginBottom: 16 }}>
              <strong style={{ color: 'var(--text)' }}>{show.movieName}</strong>
              {' · '}{show.theatreName}
              <br />
              <span style={{ fontFamily: "'DM Mono',monospace", fontSize: '.78rem' }}>
                {show.showDate} @ {show.startTime?.slice(0, 5)}
              </span>
            </p>

            {isCancelling && (
              <div className="form-group">
                <label className="flabel">
                  Cancellation Reason <span style={{ color: 'var(--red)' }}>*</span>
                </label>
                <textarea
                  className={`fctl${error ? ' err' : ''}`}
                  rows={3}
                  placeholder="e.g. Technical issue, low bookings, venue unavailable…"
                  value={reason}
                  onChange={e => { setReason(e.target.value); setError('') }}
                  style={{ resize: 'vertical', minHeight: 72 }}
                />
                {error && <span className="ferr show">{error}</span>}
              </div>
            )}

            {!isCancelling && (
              <p style={{
                textAlign: 'center', fontSize: '.82rem',
                color: 'var(--muted)', background: 'var(--beige)',
                borderRadius: 8, padding: '10px 14px',
              }}>
                Mark this show as <strong>{newStatus}</strong>?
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
            className={`btn ${isCancelling ? 'btn-danger' : 'btn-primary'}`}
            onClick={handleConfirm}
            disabled={loading}
          >
            {loading && (
              <span className="spinner-border spinner-border-sm me-1"
                style={{ width: 13, height: 13, borderWidth: 2 }} />
            )}
            Confirm
          </button>
        </div>

      </div>
    </div>
  )
}