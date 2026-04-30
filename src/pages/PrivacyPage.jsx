import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function PrivacyPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <>
      <div className="page-top">
        <div className="container">
          <h2>Privacy Policy</h2>
          <p>Last updated: January 2026</p>
          <button
            onClick={() => navigate(isAuthenticated ? '/home' : '/')}
            className="home-btn"
          >
            <i className="bi bi-house-fill me-2"></i>Back to Home
          </button>
        </div>
      </div>

      <div className="container mt-4 mb-5">
        <div className="row">
          <div className="col-md-9">

            <div className="policy-block">
              <h6 className="text-warning">1. Introduction</h6>
              <p className="simple-text">
                At CineReserve, we care about your privacy. This page explains what data we collect
                from you, why we collect it, and how we use it. Please read this carefully.
              </p>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">2. What We Collect</h6>
              <p className="simple-text">When you sign up or use CineReserve, we may collect:</p>
              <ul className="simple-list">
                <li>Your name, email address, and phone number</li>
                <li>Your date of birth and gender</li>
                <li>Your location (to show nearby theatres)</li>
                <li>Your booking history</li>
                <li>Payment details (processed by secure third-party gateways)</li>
              </ul>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">3. How We Use It</h6>
              <ul className="simple-list">
                <li>To confirm your ticket bookings</li>
                <li>To send you booking updates and reminders</li>
                <li>To improve our platform and fix issues</li>
                <li>To show you movies and theatres near you</li>
              </ul>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">4. Sharing Your Data</h6>
              <p className="simple-text">
                We do not sell your personal data to anyone. We only share your information
                with theatres to confirm bookings and with payment services to process payments.
              </p>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">5. Data Security</h6>
              <p className="simple-text">
                We take reasonable steps to keep your data safe. However, no system is 100% secure.
                Please use a strong password and keep your login details safe.
              </p>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">6. Your Rights</h6>
              <ul className="simple-list">
                <li>You can view or update your personal information anytime</li>
                <li>You can ask us to delete your account</li>
                <li>You can opt out of promotional emails</li>
              </ul>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">7. Cookies</h6>
              <p className="simple-text">
                We use cookies to remember your preferences and improve your experience.
                You can turn off cookies in your browser settings if you prefer.
              </p>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">8. Contact</h6>
              <p className="simple-text">
                If you have questions about this policy, please{' '}
                <a href="/contact" className="text-warning">contact us</a>
                {' '}or email us at support@cinereserve.com.
              </p>
            </div>

          </div>
        </div>
      </div>
    </>
  )
}