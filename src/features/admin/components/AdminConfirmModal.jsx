import { useEffect } from 'react'

export default function AdminConfirmModal({
  show,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  message,
  confirmLabel = 'Confirm',
  danger = false,
  loading = false,
  icon = '⚠️',
}) {
  useEffect(() => {
    document.body.style.overflow = show ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [show])

  function handleBackdrop(e) {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className={`overlay${show ? ' show' : ''}`} onClick={handleBackdrop}>
      <div className="adm-modal adm-modal-xs">
        <div className="adm-modal-hd">
          <div className="adm-modal-title">{title}</div>
          <button className="adm-modal-close" onClick={onClose}>
            <i className="bi bi-x"></i>
          </button>
        </div>

        <div className="confirm-icon">{icon}</div>
        <div className="confirm-msg">{message}</div>

        <div className="adm-modal-ft">
          <button className="btn btn-outline" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`}
            onClick={onConfirm}
            disabled={loading}
          >
            {loading && (
              <span
                className="spinner-border spinner-border-sm me-1"
                style={{ width: 13, height: 13, borderWidth: 2 }}
              />
            )}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}