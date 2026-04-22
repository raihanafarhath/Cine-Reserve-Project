import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import paymentService from '../../services/paymentService'

// ─── Thunks ───────────────────────────────────────────────────────────────────

// Step 0: Create booking from held seats
export const createBookingThunk = createAsyncThunk(
  'payment/createBooking',
  async ({ showId, seatIds }, { rejectWithValue }) => {
    try {
      const { data } = await paymentService.createBooking(showId, seatIds)
      return data.data   // BookingDetailResponseDTO
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to create booking'
      )
    }
  }
)

// Step 1a: Initiate payment
export const initiatePaymentThunk = createAsyncThunk(
  'payment/initiate',
  async ({ bookingId, paymentMode, couponCode }, { rejectWithValue }) => {
    try {
      const { data } = await paymentService.initiatePayment(
        bookingId, paymentMode, couponCode
      )
      return data.data   // PaymentInitiateResponseDTO
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to initiate payment'
      )
    }
  }
)

// Step 1b: Create Razorpay order
export const createRazorpayOrderThunk = createAsyncThunk(
  'payment/createRazorpayOrder',
  async ({ paymentId }, { rejectWithValue }) => {
    try {
      const { data } = await paymentService.createRazorpayOrder(paymentId)
      return data.data   // RazorpayOrderResponseDTO
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed to create Razorpay order'
      )
    }
  }
)

// Step 2: Verify payment after Razorpay callback
export const verifyPaymentThunk = createAsyncThunk(
  'payment/verify',
  async ({ paymentId, razorpayOrderId, razorpayPaymentId, razorpaySignature },
         { rejectWithValue }) => {
    try {
      const { data } = await paymentService.verifyPayment(
        paymentId, razorpayOrderId, razorpayPaymentId, razorpaySignature
      )
      return data.data   // PaymentResponseDTO
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Payment verification failed'
      )
    }
  }
)

// Coupon validation
export const validateCouponThunk = createAsyncThunk(
  'payment/validateCoupon',
  async ({ couponCode, bookingAmount }, { rejectWithValue }) => {
    try {
      const { data } = await paymentService.validateCoupon(couponCode, bookingAmount)
      return data.data   // CouponResponseDTO
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Invalid coupon code'
      )
    }
  }
)

// ─── Slice ────────────────────────────────────────────────────────────────────

const initialState = {
  // Booking
  booking:       null,   // BookingDetailResponseDTO
  bookingLoading: false,
  bookingError:   null,

  // Payment initiation
  initiated:       null,   // PaymentInitiateResponseDTO
  initiateLoading: false,
  initiateError:   null,

  // Razorpay order
  razorpayOrder:       null,   // RazorpayOrderResponseDTO
  razorpayOrderLoading: false,
  razorpayOrderError:   null,

  // Verification result
  verified:      null,   // PaymentResponseDTO (SUCCESS or FAILED)
  verifyLoading: false,
  verifyError:   null,

  // Coupon
  coupon:        null,   // CouponResponseDTO
  couponLoading: false,
  couponError:   null,
}

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    clearPaymentState: () => initialState,
    clearCoupon: (state) => {
      state.coupon      = null
      state.couponError = null
    }
  },
  extraReducers: (builder) => {
    builder

      // ── createBooking ──
      .addCase(createBookingThunk.pending, (state) => {
        state.bookingLoading = true
        state.bookingError   = null
      })
      .addCase(createBookingThunk.fulfilled, (state, { payload }) => {
        state.bookingLoading = false
        state.booking        = payload
      })
      .addCase(createBookingThunk.rejected, (state, { payload }) => {
        state.bookingLoading = false
        state.bookingError   = payload
      })

      // ── initiatePayment ──
      .addCase(initiatePaymentThunk.pending, (state) => {
        state.initiateLoading = true
        state.initiateError   = null
      })
      .addCase(initiatePaymentThunk.fulfilled, (state, { payload }) => {
        state.initiateLoading = false
        state.initiated       = payload
      })
      .addCase(initiatePaymentThunk.rejected, (state, { payload }) => {
        state.initiateLoading = false
        state.initiateError   = payload
      })

      // ── createRazorpayOrder ──
      .addCase(createRazorpayOrderThunk.pending, (state) => {
        state.razorpayOrderLoading = true
        state.razorpayOrderError   = null
      })
      .addCase(createRazorpayOrderThunk.fulfilled, (state, { payload }) => {
        state.razorpayOrderLoading = false
        state.razorpayOrder        = payload
      })
      .addCase(createRazorpayOrderThunk.rejected, (state, { payload }) => {
        state.razorpayOrderLoading = false
        state.razorpayOrderError   = payload
      })

      // ── verifyPayment ──
      .addCase(verifyPaymentThunk.pending, (state) => {
        state.verifyLoading = true
        state.verifyError   = null
      })
      .addCase(verifyPaymentThunk.fulfilled, (state, { payload }) => {
        state.verifyLoading = false
        state.verified      = payload
      })
      .addCase(verifyPaymentThunk.rejected, (state, { payload }) => {
        state.verifyLoading = false
        state.verifyError   = payload
      })

      // ── validateCoupon ──
      .addCase(validateCouponThunk.pending, (state) => {
        state.couponLoading = true
        state.couponError   = null
        state.coupon        = null
      })
      .addCase(validateCouponThunk.fulfilled, (state, { payload }) => {
        state.couponLoading = false
        state.coupon        = payload
      })
      .addCase(validateCouponThunk.rejected, (state, { payload }) => {
        state.couponLoading = false
        state.couponError   = payload
      })
  }
})

export const { clearPaymentState, clearCoupon } = paymentSlice.actions
export default paymentSlice.reducer