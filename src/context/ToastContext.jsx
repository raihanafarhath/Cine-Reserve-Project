import { createContext, useContext, useState, useCallback, useRef } from 'react'

const ToastContext = createContext(null)

let _id = 0

/**
 * Toast types: 'success' | 'error' | 'warning' | 'info'
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef({})

  const remove = useCallback((id) => {
    clearTimeout(timers.current[id])
    delete timers.current[id]
    setToasts(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t))
    // Remove from DOM after exit animation
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 350)
  }, [])

  const show = useCallback((message, type = 'info', duration = 3500) => {
    const id = ++_id
    setToasts(prev => [...prev, { id, message, type, leaving: false }])
    timers.current[id] = setTimeout(() => remove(id), duration)
    return id
  }, [remove])

  const toast = {
    success: (msg, dur)  => show(msg, 'success', dur),
    error:   (msg, dur)  => show(msg, 'error',   dur),
    warning: (msg, dur)  => show(msg, 'warning', dur),
    info:    (msg, dur)  => show(msg, 'info',    dur),
  }

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastContainer toasts={toasts} onRemove={remove} />
    </ToastContext.Provider>
  )
}

export const useToast = () => useContext(ToastContext)

/* ─── Internal components ───────────────────────────────────────────────── */

const CONFIG = {
  success: {
    icon: 'bi-check-circle-fill',
    bg: '#0d1f12',
    border: '#2ecc71',
    color: '#2ecc71',
    progress: '#2ecc71',
  },
  error: {
    icon: 'bi-x-circle-fill',
    bg: '#1f0d0d',
    border: '#dc3545',
    color: '#ff6b6b',
    progress: '#dc3545',
  },
  warning: {
    icon: 'bi-exclamation-triangle-fill',
    bg: '#1f1a0d',
    border: '#ffc107',
    color: '#ffc107',
    progress: '#ffc107',
  },
  info: {
    icon: 'bi-info-circle-fill',
    bg: '#0d131f',
    border: '#4dabf7',
    color: '#4dabf7',
    progress: '#4dabf7',
  },
}

function ToastContainer({ toasts, onRemove }) {
  if (!toasts.length) return null

  return (
    <>
      <style>{`
        @keyframes toastSlideIn {
          from { transform: translateX(110%); opacity: 0; }
          to   { transform: translateX(0);    opacity: 1; }
        }
        @keyframes toastSlideOut {
          from { transform: translateX(0);    opacity: 1; max-height: 100px; margin-bottom: 10px; }
          to   { transform: translateX(110%); opacity: 0; max-height: 0;    margin-bottom: 0; }
        }
        @keyframes toastProgress {
          from { width: 100%; }
          to   { width: 0%; }
        }
        .cr-toast {
          animation: toastSlideIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
          will-change: transform, opacity;
        }
        .cr-toast.leaving {
          animation: toastSlideOut 0.35s ease-in forwards;
          overflow: hidden;
        }
        .cr-toast-progress {
          animation: toastProgress 3.5s linear forwards;
        }
        .cr-toast-close:hover {
          opacity: 1 !important;
          transform: scale(1.2);
        }
      `}</style>

      <div style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        pointerEvents: 'none',
        maxWidth: 360,
        width: 'calc(100vw - 48px)',
      }}>
        {toasts.map(t => (
          <Toast key={t.id} toast={t} onRemove={onRemove} />
        ))}
      </div>
    </>
  )
}

function Toast({ toast, onRemove }) {
  const cfg = CONFIG[toast.type] || CONFIG.info

  return (
    <div
      className={`cr-toast${toast.leaving ? ' leaving' : ''}`}
      style={{
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        borderLeft: `4px solid ${cfg.border}`,
        borderRadius: 10,
        padding: '12px 14px 14px',
        boxShadow: `0 8px 32px rgba(0,0,0,0.45), 0 0 0 1px ${cfg.border}22`,
        pointerEvents: 'all',
        position: 'relative',
        overflow: 'hidden',
        backdropFilter: 'blur(8px)',
      }}
    >
      {/* Top row */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
        <i
          className={`bi ${cfg.icon}`}
          style={{ color: cfg.color, fontSize: '1.1rem', marginTop: 1, flexShrink: 0 }}
        />
        <span style={{
          color: '#f0f0f0',
          fontSize: '0.875rem',
          lineHeight: 1.45,
          flex: 1,
          fontFamily: "'Segoe UI', sans-serif",
          fontWeight: 500,
        }}>
          {toast.message}
        </span>
        <button
          className="cr-toast-close"
          onClick={() => onRemove(toast.id)}
          style={{
            background: 'none',
            border: 'none',
            color: '#888',
            cursor: 'pointer',
            padding: '0 0 0 6px',
            fontSize: '1rem',
            opacity: 0.7,
            transition: 'opacity 0.15s, transform 0.15s',
            flexShrink: 0,
            lineHeight: 1,
          }}
        >
          <i className="bi bi-x-lg" />
        </button>
      </div>

      {/* Progress bar */}
      {!toast.leaving && (
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          height: 3,
          background: `${cfg.progress}33`,
          width: '100%',
        }}>
          <div
            className="cr-toast-progress"
            style={{
              height: '100%',
              background: cfg.progress,
              borderRadius: '0 0 0 10px',
            }}
          />
        </div>
      )}
    </div>
  )
}