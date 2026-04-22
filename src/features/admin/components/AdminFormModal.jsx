import { useEffect } from 'react'

export default function AdminFormModal({
  show,
  onClose,
  title,
  size = 'md',
  onSubmit,
  submitLabel = 'Save',
  saving = false,
  children,
}) {
  useEffect(() => {
    document.body.style.overflow = show ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [show])

  function handleBackdrop(e) {
    if (e.target === e.currentTarget) onClose()
  }

  const sizeClass = {
    xs: 'adm-modal-xs',
    sm: 'adm-modal-sm',
    md: '',
    lg: 'adm-modal-lg',
  }[size] || ''

  return (
    <div
      className={`overlay${show ? ' show' : ''}`}
      onClick={handleBackdrop}
    >
      <div className={`adm-modal ${sizeClass}`}>
        {/* Header */}
        <div className="adm-modal-hd">
          <div className="adm-modal-title">{title}</div>
          <button className="adm-modal-close" onClick={onClose}>
            <i className="bi bi-x"></i>
          </button>
        </div>

        {/* Body */}
        <div>{children}</div>

        {/* Footer */}
        <div className="adm-modal-ft">
          <button className="btn btn-outline" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          {onSubmit && (
            <button className="btn btn-primary" onClick={onSubmit} disabled={saving}>
              {saving && (
                <span
                  className="spinner-border spinner-border-sm me-1"
                  style={{ width: 13, height: 13, borderWidth: 2 }}
                />
              )}
              <i className={`bi bi-check-lg${saving ? ' d-none' : ''}`}></i>
              {submitLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}