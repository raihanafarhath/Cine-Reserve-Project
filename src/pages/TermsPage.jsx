import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function TermsPage() {
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()

  return (
    <>
      <div className="page-top">
        <div className="container">
          <h2>Terms and Conditions</h2>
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
              <h6 className="text-warning">1. Acceptance</h6>
              <p className="simple-text">
                By using CineReserve, you agree to follow these terms and conditions.
                If you do not agree, please stop using our platform.
                We may update these terms at any time without prior notice.
              </p>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">2. Your Account</h6>
              <p className="simple-text">When you create an account you are responsible for:</p>
              <ul className="simple-list">
                <li>Keeping your password safe and private</li>
                <li>Making sure the information you provide is correct</li>
                <li>All activity that happens under your account</li>
                <li>Letting us know if someone else uses your account without permission</li>
              </ul>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">3. Booking Tickets</h6>
              <ul className="simple-list">
                <li>All bookings depend on seat availability at the time of booking</li>
                <li>Ticket prices are decided by theatres and may change</li>
                <li>A confirmation will be sent to your email after booking</li>
                <li>Carry your booking confirmation and a valid ID to the theatre</li>
                <li>CineReserve is not responsible if a show is cancelled by the theatre</li>
              </ul>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">4. Cancellations and Refunds</h6>
              <ul className="simple-list">
                <li>Cancellations made more than 2 hours before showtime will get a full refund</li>
                <li>Cancellations within 2 hours of showtime will not be refunded</li>
                <li>Refunds take 5 to 7 working days to process</li>
                <li>Convenience fees will not be refunded</li>
              </ul>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">5. Payments</h6>
              <p className="simple-text">
                All payments are handled by secure third-party payment gateways.
                We do not store your card details. If a payment fails, please check
                your bank before trying again to avoid double charges.
              </p>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">6. Things You Should Not Do</h6>
              <ul className="simple-list">
                <li>Do not use CineReserve for any illegal activity</li>
                <li>Do not resell tickets purchased on our platform</li>
                <li>Do not try to hack or damage our website</li>
                <li>Do not create fake accounts to misuse offers</li>
              </ul>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">7. Our Responsibility</h6>
              <p className="simple-text">
                CineReserve is not responsible for show cancellations, technical problems,
                or changes made by theatres. Our responsibility is limited to the amount
                you paid for the booking in question.
              </p>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">8. Governing Law</h6>
              <p className="simple-text">
                These terms are governed by the laws of India.
                Any disputes will be handled in the courts of Chennai, Tamil Nadu.
              </p>
            </div>

            <div className="policy-block">
              <h6 className="text-warning">9. Contact</h6>
              <p className="simple-text">
                If you have any questions about these terms, please{' '}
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