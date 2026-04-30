import api from '../utils/axiosInstance'

const authService = {
  login(email, password) {
    return api.post('/api/auth/login', { email, password })
  },
  register(payload) {
    return api.post('/api/auth/register', payload)
  },
  logout(refreshToken) {
    return api.post('/api/auth/logout', { refreshToken })
  },
  forgotPassword(email, newPassword) {
    return api.post('/api/auth/forgetpass', { email, newPassword })
  },
  refreshToken(refreshToken) {
    return api.post('/api/auth/refresh', { refreshToken })
  },
  sendOtp: (email) =>
  api.post('/api/auth/send-otp', { email }),
  
  verifyOtp: (email, otp) =>
  api.post('/api/auth/verify-otp', { email, otp }),
}

export default authService