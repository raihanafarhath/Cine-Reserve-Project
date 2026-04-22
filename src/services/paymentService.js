import api from "../utils/axiosInstance"
const paymentService = {

  
  createBooking(showId, seatIds) {
    return api.post('/api/bookings', { showId, seatIds })
  },


  initiatePayment(bookingId, paymentMode, couponCode = null) {
    return api.post('/api/payments/initiate', {
      bookingId,
      paymentMode,
      ...(couponCode ? { couponCode } : {})
    })
  },

  createRazorpayOrder(paymentId) {
    return api.post('/api/payments/razorpay/create-order', { paymentId })
  },

  verifyPayment(paymentId, razorpayOrderId, razorpayPaymentId, razorpaySignature) {
    return api.post('/api/payments/razorpay/verify', {
      paymentId,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature
    })
  },

  validateCoupon(couponCode, bookingAmount) {
    return api.post('/api/coupons/validate', { couponCode, bookingAmount })
  },

}

export default paymentService