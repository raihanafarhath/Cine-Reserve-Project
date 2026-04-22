import { configureStore } from '@reduxjs/toolkit'
import authReducer from './auth/authSlice'
import paymentReducer from './payment/paymentSlice'

const store = configureStore({
  reducer: {
    auth: authReducer,
    payment: paymentReducer,
  }
})

export default store