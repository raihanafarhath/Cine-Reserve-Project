import { useEffect, useRef } from 'react'

const ICONS = {
  success: 'bi-check-circle-fill',
  error:   'bi-x-circle-fill',
  info:    'bi-info-circle-fill',
  warning: 'bi-exclamation-triangle-fill',
}

/**
 * AdminToast — global toast notification.
 *
 * Props:
 *   toast   — { message, type } | null
 *   onDone  — called after toast auto-hides
 *
 * Usage pattern:
 *   const [toast, setToast] = useState(null)
 *   setToast({ message: 'City created!', type: 'success' })
 *
 *   <AdminToast toast={toast} onDone={() => setToast(null)} />
 */
export default function AdminToast({ toast, onDone }) {
  const timerRef = useRef(null)
  const visible  = !!toast

  useEffect(() => {
    if (visible) {
      clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => onDone?.(), 3000)
    }
    return () => clearTimeout(timerRef.current)
  }, [toast, visible, onDone])

  const type = toast?.type || 'success'
  const bgMap = {
    success: 'var(--green)',
    error:   'var(--red)',
    info:    'var(--navy2)',
    warning: 'var(--amber)',
  }

  return (
    <div
      id="toast"
      className={visible ? 'show' : ''}
      style={visible ? { background: bgMap[type] } : {}}
    >
      {toast && (
        <>
          <i className={`bi ${ICONS[type] || ICONS.info}`}></i>
          {toast.message}
        </>
      )}
    </div>
  )
}