import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { clearError } from '../../store/auth/authSlice'
import LoginForm from '../../features/auth/components/LoginForm'
import SignupForm from '../../features/auth/components/SignupForm'
import ForgotPasswordStepEmail from '../../features/auth/components/ForgotPasswordStepEmail'
import ForgotPasswordStepOtp   from '../../features/auth/components/ForgotPasswordStepOtp'
import ForgotPasswordStepReset from '../../features/auth/components/ForgotPasswordStepReset'
import { useEffect } from 'react'

// view can be: 'login' | 'signup' | 'forgot-email' | 'forgot-otp' | 'forgot-reset'
export default function AuthModal({ show, onClose, initialView = 'login' }) {
  const dispatch = useDispatch()
  const [view, setView] = useState(initialView)
  const [forgotEmail,  setForgotEmail]  = useState('')
  const [forgotOtp,    setForgotOtp]    = useState('')
  const [successMsg,   setSuccessMsg]   = useState('')

  useEffect(() => {
  if (show) setView(initialView)
}, [show, initialView])

  function switchTo(v) { dispatch(clearError()); setSuccessMsg(''); setView(v) }
  function close() { switchTo('login'); onClose() }

  function handleForgotEmailNext(email, otp) {
    setForgotEmail(email); setForgotOtp(otp); setView('forgot-otp')
  }
  function handleForgotOtpNext()  { setView('forgot-reset') }
  function handleResetSuccess()   {
    setSuccessMsg('Password reset successful! Please log in.')
    switchTo('login')
  }

  if (!show) return null

  return (
    <>
      {/* backdrop */}
      <div className="modal-backdrop fade show" style={{ zIndex: 1040 }} onClick={close}></div>

      <div className="modal fade show d-block" style={{ zIndex: 1050 }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content custom-modal">
            <div className="modal-body p-4">

              {successMsg && (
                <div className="alert py-2 mb-3"
                  style={{ background:'#f0fff4', border:'1px solid #1b2a4a', borderRadius:8, color:'#1b2a4a', fontSize:'0.85rem' }}>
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
                  otp={forgotOtp}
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