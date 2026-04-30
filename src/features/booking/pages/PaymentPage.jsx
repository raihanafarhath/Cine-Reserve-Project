import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { useAuth } from '../../../context/AuthContext'
import Navbar from '../../../components/common/Navbar'
import SecondNavbar from '../../../components/common/SecondNavbar'
import Footer from '../../../components/common/Footer'
import { useRazorpay } from '../../../services/useRazorpay'
import {
  createBookingThunk,
  initiatePaymentThunk,
  createRazorpayOrderThunk,
  verifyPaymentThunk,
  validateCouponThunk,
  clearCoupon,
  clearPaymentState,
} from '../../../store/payment/paymentSlice'
import '../../../assets/styles/bookingcss.css'
import api from '../../../utils/axiosInstance'

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmtTime(t) {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`
}
function fmtDate(d) {
  if (!d) return ''
  return new Date(d + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  })
}

// ─── Payment modes matching backend PaymentMode enum ─────────────────────────
const PAYMENT_MODES = [
  { value: 'UPI',  label: 'UPI',                icon: 'bi-phone' },
  { value: 'CARD', label: 'DEBIT / CREDIT CARD', icon: 'bi-credit-card' },
]

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function PaymentPage() {
  const dispatch         = useDispatch()
  const navigate         = useNavigate()
  const location         = useLocation()
  const { user }         = useAuth()
  const { openCheckout } = useRazorpay()

  // ── Booking context passed from SeatSelectionPage ─────────────────────────
  const {
    showId,
    movieName       = '',
    posterUrl       = '',
    language        = '',
    ageRating       = '',
    durationMinutes = 0,
    theatreName     = '',
    screenName      = '',
    showDate        = '',
    startTime       = '',
    heldSeatIds     = [],
    seatNumbers     = [],
    selectedSeats   = [],
    subtotal        = 0,
    total           = 0,
  } = location.state || {}

  // ── Redux state ───────────────────────────────────────────────────────────
  const {
    booking,         bookingLoading,       bookingError,
    initiated,       initiateLoading,      initiateError,
    razorpayOrder,   razorpayOrderLoading, razorpayOrderError,
    verifyLoading,   verifyError,
    coupon,          couponLoading,        couponError,
  } = useSelector(s => s.payment)

  // ── Local UI state ────────────────────────────────────────────────────────
  const [paymentMode,      setPaymentMode]      = useState('UPI')
  const [couponInput,      setCouponInput]      = useState('')
  const [step,             setStep]             = useState('idle')
  const [availableCoupons, setAvailableCoupons] = useState([])
  const [couponsLoading,   setCouponsLoading]   = useState(true)
  // step: idle | booking | initiating | ordering | checkout | verifying | done | failed

  // ── Derived amounts ───────────────────────────────────────────────────────
  const gstAmount   = Math.round(subtotal * 0.18)
  const discount    = coupon?.discountAmount ?? 0
  const finalAmount = coupon?.finalAmount   ?? total

  // ── Fetch active coupons from backend ─────────────────────────────────────
  useEffect(() => {
    setCouponsLoading(true)
    api.get('/api/coupons/active')
      .then(res => {
        if (res?.data?.data) setAvailableCoupons(res.data.data)
      })
      .catch(() => {
        // Silently fail — coupons section just shows empty
        setAvailableCoupons([])
      })
      .finally(() => setCouponsLoading(false))
  }, [])

  // ── Cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => () => { dispatch(clearPaymentState()) }, [])

  // ── Step: booking created → initiate payment ──────────────────────────────
  useEffect(() => {
    if (booking && step === 'booking') {
      setStep('initiating')
      dispatch(initiatePaymentThunk({
        bookingId:  booking.bookingId,
        paymentMode,
        couponCode: coupon?.couponCode || null,
      }))
    }
  }, [booking])

  // ── Step: payment initiated → create Razorpay order ──────────────────────
  useEffect(() => {
    if (initiated && step === 'initiating') {
      setStep('ordering')
      dispatch(createRazorpayOrderThunk({ paymentId: initiated.paymentId }))
    }
  }, [initiated])

  // ── Step: Razorpay order ready → open checkout popup ─────────────────────
  useEffect(() => {
    if (razorpayOrder && step === 'ordering') {
      setStep('checkout')
      openCheckout({
        key:         razorpayOrder.keyId,
        amount:      razorpayOrder.amountInPaise,
        currency:    razorpayOrder.currency,
        orderId:     razorpayOrder.razorpayOrderId,
        description: movieName,
        prefill: {
          name:    user?.fullName || '',
          email:   user?.email   || '',
          contact: '',
        },
        onSuccess: (response) => {
          setStep('verifying')
          dispatch(verifyPaymentThunk({
            paymentId:         initiated.paymentId,
            razorpayOrderId:   response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          }))
        },
        onFailure: () => setStep('failed'),
        onDismiss: () => setStep('idle'),
      })
    }
  }, [razorpayOrder])

  // ── Step: verified → navigate to confirmation ─────────────────────────────
  useEffect(() => {
    if (step === 'verifying' && !verifyLoading) {
      if (verifyError) {
        setStep('failed')
      } else {
        setStep('done')
        navigate('/booking/confirmation', {
          state: {
            bookingId:   booking?.bookingId,
            movieName,   posterUrl, language, ageRating,
            theatreName, screenName, showDate, startTime,
            seatNumbers,
            subtotal,
            gst:         gstAmount,
            discount,
            total:       finalAmount,
            paymentMode,
          },
        })
      }
    }
  }, [verifyLoading, verifyError])

  // ── Coupon handlers ───────────────────────────────────────────────────────
  function handleApplyCoupon() {
    const code = couponInput.trim().toUpperCase()
    if (!code) return
    dispatch(validateCouponThunk({ couponCode: code, bookingAmount: total }))
  }

  function handleClearCoupon() {
    setCouponInput('')
    dispatch(clearCoupon())
  }

  function handleCouponCardClick(code) {
    setCouponInput(code)
    dispatch(clearCoupon())
  }

  // ── Pay Now ───────────────────────────────────────────────────────────────
  function handlePayNow() {
    if (step !== 'idle' || heldSeatIds.length === 0) return
    setStep('booking')
    dispatch(createBookingThunk({ showId, seatIds: heldSeatIds }))
  }

  const anyError     = bookingError || initiateError || razorpayOrderError || verifyError
  const isProcessing = ['booking', 'initiating', 'ordering', 'checkout', 'verifying'].includes(step)

  const stepLabel = {
    booking:    'Creating booking…',
    initiating: 'Preparing payment…',
    ordering:   'Opening Razorpay…',
    verifying:  'Verifying payment…',
  }

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <>
      <Navbar />
      <SecondNavbar showFilters={false} />

      <div className="container my-4">
        <div className="row g-4">

          {/* ── LEFT: payment method ── */}
          <div className="col-md-4">
            <p style={styles.sectionTitle}>Payment Method</p>

            {PAYMENT_MODES.map(mode => (
              <div
                key={mode.value}
                className={`payment-option${paymentMode === mode.value ? ' active' : ''}`}
                onClick={() => !isProcessing && setPaymentMode(mode.value)}
                style={{ cursor: isProcessing ? 'default' : 'pointer', marginBottom: 4 }}
              >
                <i className={`bi ${mode.icon} me-2`}></i>
                {mode.label}
                {paymentMode === mode.value && (
                  <i
                    className="bi bi-check-circle-fill ms-auto"
                    style={{ color: '#1b2a4a', fontSize: '0.9rem' }}
                  />
                )}
              </div>
            ))}

            <p style={{ fontSize: '0.76rem', color: '#9a9490', marginTop: 12 }}>
              <i className="bi bi-shield-lock me-1"></i>
              Powered by Razorpay. Payments are secure and encrypted.
            </p>

            {/* Step indicator */}
            {isProcessing && step !== 'checkout' && (
              <div style={styles.stepBox}>
                <span className="spinner-border spinner-border-sm me-2"></span>
                {stepLabel[step]}
              </div>
            )}

            {/* Error box */}
            {anyError && (
              <div style={styles.errorBox}>
                <i className="bi bi-exclamation-circle me-1"></i>
                {anyError}
              </div>
            )}

            {/* Failed state */}
            {step === 'failed' && (
              <div style={{ ...styles.errorBox, marginTop: 8 }}>
                <i className="bi bi-x-circle-fill me-1"></i>
                Payment failed or cancelled.
                <br />
                <button
                  className="btn btn-sm mt-2"
                  style={styles.retryBtn}
                  onClick={() => setStep('idle')}
                >
                  Retry Payment
                </button>
              </div>
            )}
          </div>

          {/* ── MIDDLE: order summary ── */}
          <div className="col-md-4">
            <p style={styles.sectionTitle}>Order Summary</p>

            <div className="payment-summary-box">

              {/* Movie info */}
              <div className="d-flex gap-3 mb-3">
                {posterUrl && (
                  <img
                    src={posterUrl}
                    className="ticket-poster"
                    alt={movieName}
                    onError={e => { e.target.style.display = 'none' }}
                  />
                )}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={styles.movieTitle}>
                    {(movieName || '—').toUpperCase()}
                  </p>
                  <p style={styles.movieSub}>{theatreName || '—'}</p>
                  <p style={styles.movieSub}>
                    {fmtDate(showDate)}{startTime ? ` | ${fmtTime(startTime)}` : ''}
                  </p>
                  <p style={styles.movieSub}>
                    {screenName && <span>{screenName} · </span>}
                    Seats: {seatNumbers.length > 0 ? seatNumbers.join(', ') : '—'}
                  </p>
                  {(language || ageRating) && (
                    <p style={{ ...styles.movieSub, marginTop: 4 }}>
                      {language  && <span className="seat-tag me-1">{language}</span>}
                      {ageRating && <span className="seat-tag">{ageRating}</span>}
                    </p>
                  )}
                </div>
              </div>

              <hr className="ticket-divider" />

              {/* Seat breakdown */}
              {selectedSeats.length > 0 && (
                <>
                  {selectedSeats.map(s => (
                    <div key={s.showSeatId} className="ticket-price-row">
                      <span style={{ color: '#6b6560', fontSize: '0.8rem' }}>
                        {s.seatNumber}
                        <span style={{
                          marginLeft: 6, fontSize: '0.7rem',
                          background: 'rgba(27,42,74,0.08)',
                          borderRadius: 4, padding: '1px 6px',
                        }}>
                          {s.seatType}
                        </span>
                      </span>
                      <span style={{ color: '#1a1a2e', fontSize: '0.8rem', fontWeight: 600 }}>
                        ₹ {s.price}
                      </span>
                    </div>
                  ))}
                  <hr className="ticket-divider" />
                </>
              )}

              {/* Pricing rows */}
              <div className="ticket-price-row">
                <span style={styles.priceLabel}>Ticket Price</span>
                <span style={styles.priceValue}>₹ {subtotal}</span>
              </div>
              <div className="ticket-price-row">
                <span style={styles.priceLabel}>GST (18%)</span>
                <span style={styles.priceValue}>₹ {gstAmount}</span>
              </div>
              {discount > 0 && (
                <div className="ticket-price-row">
                  <span style={{ color: '#28a745', fontSize: '0.83rem' }}>
                    Discount ({coupon.couponCode})
                  </span>
                  <span style={{ color: '#28a745', fontSize: '0.83rem', fontWeight: 600 }}>
                    − ₹ {discount}
                  </span>
                </div>
              )}

              <hr className="ticket-divider" />

              {/* Coupon input */}
              <div className="d-flex gap-2">
                <input
                  type="text"
                  className="payment-input flex-fill"
                  placeholder="Coupon code"
                  value={couponInput}
                  onChange={e => setCouponInput(e.target.value.toUpperCase())}
                  onKeyDown={e => e.key === 'Enter' && handleApplyCoupon()}
                  disabled={!!coupon || isProcessing}
                />
                {coupon ? (
                  <button
                    className="btn btn-sm"
                    style={styles.outlineNavyBtn}
                    onClick={handleClearCoupon}
                    disabled={isProcessing}
                  >
                    REMOVE
                  </button>
                ) : (
                  <button
                    className="btn btn-sm"
                    style={styles.navyBtn}
                    onClick={handleApplyCoupon}
                    disabled={couponLoading || !couponInput.trim() || isProcessing}
                  >
                    {couponLoading
                      ? <span className="spinner-border spinner-border-sm"></span>
                      : 'APPLY'
                    }
                  </button>
                )}
              </div>

              {coupon && (
                <p style={{ color: '#28a745', fontSize: '0.78rem', marginTop: 6, marginBottom: 0 }}>
                  <i className="bi bi-check-circle-fill me-1"></i>
                  Coupon applied! You save ₹{discount}.
                </p>
              )}
              {couponError && (
                <p style={{ color: '#dc3545', fontSize: '0.78rem', marginTop: 6, marginBottom: 0 }}>
                  <i className="bi bi-x-circle me-1"></i>
                  {couponError}
                </p>
              )}

              <hr className="ticket-divider" />

              <div className="d-flex justify-content-between align-items-center">
                <span style={{ color: '#1a1a2e', fontWeight: 700, fontSize: '0.9rem' }}>
                  AMOUNT PAYABLE
                </span>
                <span style={{ color: '#1b2a4a', fontWeight: 800, fontSize: '1.1rem' }}>
                  ₹ {finalAmount}
                </span>
              </div>
            </div>
          </div>

          {/* ── RIGHT: live coupons + pay button ── */}
          <div className="col-md-4">
            <p style={styles.sectionTitle}>Available Coupons</p>

            {couponsLoading ? (
              <div style={{ textAlign: 'center', padding: '16px 0' }}>
                <span className="spinner-border spinner-border-sm"
                      style={{ color: '#1b2a4a' }}></span>
              </div>
            ) : availableCoupons.length === 0 ? (
              <p style={{ color: '#9a9490', fontSize: '0.8rem', marginBottom: 12 }}>
                No coupons available right now.
              </p>
            ) : (
              availableCoupons.map(c => (
                <div
                  key={c.couponCode}
                  className="coupon-card"
                  onClick={() => !isProcessing && handleCouponCardClick(c.couponCode)}
                  style={{ cursor: isProcessing ? 'default' : 'pointer' }}
                >
                  <p className="coupon-code">{c.couponCode}</p>
                  <p className="coupon-desc">{c.description}</p>
                  {c.minBookingAmount > 0 && (
                    <p style={{ fontSize: '0.68rem', color: '#9a9490', margin: 0 }}>
                      Min. booking ₹{c.minBookingAmount}
                    </p>
                  )}
                </div>
              ))
            )}

            <button
              className="btn w-100 mt-3 book-pay-btn"
              style={{
                ...styles.navyBtn,
                padding:       '12px',
                fontSize:      '0.95rem',
                fontWeight:    700,
                letterSpacing: '1px',
                borderRadius:  8,
                opacity: (isProcessing || heldSeatIds.length === 0) ? 0.65 : 1,
              }}
              onClick={handlePayNow}
              disabled={isProcessing || heldSeatIds.length === 0}
            >
              {isProcessing && step !== 'checkout'
                ? <><span className="spinner-border spinner-border-sm me-2"></span>Processing…</>
                : <>PAY NOW — ₹ {finalAmount}</>
              }
            </button>

            <p style={{
              fontSize: '0.73rem', color: '#9a9490',
              textAlign: 'center', marginTop: 10,
            }}>
              <i className="bi bi-clock me-1"></i>
              Seats held for 5 minutes. Complete payment before the timer expires.
            </p>
          </div>

        </div>
      </div>

      <Footer />
    </>
  )
}

// ─── Inline styles ────────────────────────────────────────────────────────────
const styles = {
  sectionTitle: {
    color: '#1a1a2e', fontWeight: 700, fontSize: '1rem', marginBottom: 16,
  },
  movieTitle: {
    color: '#1a1a2e', fontWeight: 700, fontSize: '0.92rem', marginBottom: 4,
  },
  movieSub: {
    color: '#6b6560', fontSize: '0.8rem', marginBottom: 2,
  },
  priceLabel: {
    color: '#6b6560', fontSize: '0.83rem',
  },
  priceValue: {
    color: '#1a1a2e', fontSize: '0.83rem', fontWeight: 600,
  },
  navyBtn: {
    background: '#1b2a4a', color: '#ffffff',
    border: '1px solid #1b2a4a', fontWeight: 600,
  },
  outlineNavyBtn: {
    background: 'transparent', color: '#1b2a4a',
    border: '1px solid #1b2a4a', fontWeight: 600,
  },
  stepBox: {
    marginTop: 12, color: '#1b2a4a',
    fontSize: '0.82rem', fontWeight: 600,
    background: 'rgba(27,42,74,0.06)',
    border: '1px solid rgba(27,42,74,0.15)',
    borderRadius: 8, padding: '10px 14px',
  },
  errorBox: {
    background: 'rgba(220,53,69,0.06)',
    border: '1px solid rgba(220,53,69,0.2)',
    borderRadius: 8, padding: '10px 14px',
    color: '#dc3545', fontSize: '0.82rem', marginTop: 12,
  },
  retryBtn: {
    background: 'transparent', color: '#dc3545',
    border: '1px solid #dc3545', fontWeight: 600, fontSize: '0.8rem',
  },
}