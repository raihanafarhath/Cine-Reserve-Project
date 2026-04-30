import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import LoginForm from '../../features/auth/components/LoginForm'
import SignupForm from '../../features/auth/components/SignupForm'
import ForgotPasswordStepEmail from '../../features/auth/components/ForgotPasswordStepEmail'
import ForgotPasswordStepOtp   from '../../features/auth/components/ForgotPasswordStepOtp'
import ForgotPasswordStepReset from '../../features/auth/components/ForgotPasswordStepReset'

// view can be: 'login' | 'signup' | 'forgot-email' | 'forgot-otp' | 'forgot-reset'
export default function AuthModal({ show, onClose, initialView = 'login' }) {
  const { clearError } = useAuth()
  const [view,        setView]        = useState(initialView)
  const [forgotEmail, setForgotEmail] = useState('')
  const [successMsg,  setSuccessMsg]  = useState('')

  useEffect(() => {
    if (show) setView(initialView)
  }, [show, initialView])

  function switchTo(v) { clearError(); setSuccessMsg(''); setView(v) }
  function close()     { switchTo('login'); onClose() }

  // Step 1 → Step 2: only email now, no otp
  function handleForgotEmailNext(email) {
    setForgotEmail(email)
    setView('forgot-otp')
  }

  // Step 2 → Step 3
  function handleForgotOtpNext() { setView('forgot-reset') }

  function handleResetSuccess() {
    setSuccessMsg('Password reset successful! Please log in.')
    switchTo('login')
  }

  if (!show) return null

  return (
    <>
      <div className="modal-backdrop fade show" style={{ zIndex: 1040 }}></div>

      <div className="modal fade show d-block" style={{ zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content custom-modal" style={{ position: 'relative' }}>

            {/* × close button */}
            <button
              type="button" onClick={close} aria-label="Close"
              style={{
                position: 'absolute', top: '14px', right: '16px', zIndex: 10,
                background: 'transparent', border: 'none',
                fontSize: '1.4rem', lineHeight: 1,
                color: '#6b6560', cursor: 'pointer', padding: '0 4px', transition: 'color 0.15s',
              }}
              onMouseOver={e => e.currentTarget.style.color = '#1a1a2e'}
              onMouseOut={e  => e.currentTarget.style.color = '#6b6560'}
            >
              &times;
            </button>

            <div className="modal-body p-4">

              {successMsg && (
                <div className="alert py-2 mb-3"
                  style={{ background: '#f0fff4', border: '1px solid #1b2a4a', borderRadius: 8, color: '#1b2a4a', fontSize: '0.85rem' }}>
                  <i className="bi bi-check-circle-fill me-2"></i>{successMsg}
                </div>
              )}

              {view === 'login' && (
                <LoginForm
                  onSwitchToSignup={() => switchTo('signup')}
                  onSwitchToForgot={() => switchTo('forgot-email')}
                  onClose={close}
                />
              )}
              {view === 'signup' && (
                <SignupForm
                  onSwitchToLogin={() => switchTo('login')}
                  onClose={close}
                />
              )}
              {view === 'forgot-email' && (
                <ForgotPasswordStepEmail
                  onNext={handleForgotEmailNext}
                  onBack={() => switchTo('login')}
                />
              )}
              {view === 'forgot-otp' && (
                <ForgotPasswordStepOtp
                  email={forgotEmail}
                  onNext={handleForgotOtpNext}
                  onBack={() => switchTo('forgot-email')}
                />
              )}
              {view === 'forgot-reset' && (
                <ForgotPasswordStepReset
                  email={forgotEmail}
                  onSuccess={handleResetSuccess}
                  onBack={() => switchTo('forgot-otp')}
                />
              )}

            </div>
          </div>
        </div>
      </div>
    </>
  )
}