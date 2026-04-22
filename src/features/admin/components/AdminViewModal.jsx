import { useEffect } from 'react'

export default function AdminViewModal({
  show,
  onClose,
  title,
  size = 'sm',
  fields = [],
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
    <div className={`overlay${show ? ' show' : ''}`} onClick={handleBackdrop}>
      <div className={`adm-modal ${sizeClass}`}>
        <div className="adm-modal-hd">
          <div className="adm-modal-title">{title}</div>
          <button className="adm-modal-close" onClick={onClose}>
            <i className="bi bi-x"></i>
          </button>
        </div>

        <div className="det-grid">
          {fields.map((f, i) => (
            <div key={i} className={`det-field${f.full ? ' full' : ''}`}>
              <div className="det-label">{f.label}</div>
              <div className="det-val">{f.value ?? '—'}</div>
            </div>
          ))}
        </div>

        {children}

        <div className="adm-modal-ft">
          <button className="btn btn-outline" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}