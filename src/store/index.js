import { configureStore } from '@reduxjs/toolkit'
import paymentReducer from './payment/paymentSlice'
import bookingReducer from './booking/bookingSlice'

const store = configureStore({
  reducer: {
    payment: paymentReducer,
    booking: bookingReducer,
  }
})

export default store