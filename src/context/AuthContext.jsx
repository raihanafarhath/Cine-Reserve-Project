import { createContext, useContext, useEffect, useState } from 'react'
import authService   from '../services/authService'
import { tokenHelper } from '../utils/tokenHelper'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {

  const [user,            setUser]            = useState(() => tokenHelper.getUser())
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!tokenHelper.getAccessToken())
  const [loading,         setLoading]         = useState(false)
  const [error,           setError]           = useState(null)
  const [registerSuccess, setRegisterSuccess] = useState(false)

  // Re-hydrate on mount (in case localStorage was set in another tab)
  useEffect(() => {
    const savedUser  = tokenHelper.getUser()
    const savedToken = tokenHelper.getAccessToken()
    if (savedUser && savedToken) {
      setUser(savedUser)
      setIsAuthenticated(true)
    }
  }, [])

  // ── Login ──────────────────────────────────────────────────────────────────
  async function login(email, password) {
    setLoading(true)
    setError(null)
    try {
      const { data } = await authService.login(email, password)
      const { accessToken, refreshToken, ...userData } = data.data
      tokenHelper.saveTokens(accessToken, refreshToken)
      tokenHelper.saveUser(userData)
      setUser(userData)
      setIsAuthenticated(true)
      return { success: true, user: userData }
    } catch (err) {
      const msg = err.response?.data?.message || 'Login failed. Please try again.'
      setError(msg)
      return { success: false, error: msg }
    } finally {
      setLoading(false)
    }
  }

  // ── Register ───────────────────────────────────────────────────────────────
  async function register(payload) {
    setLoading(true)
    setError(null)
    try {
      await authService.register(payload)
      setRegisterSuccess(true)
      return { success: true }
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed. Please try again.'
      setError(msg)
      return { success: false, error: msg }
    } finally {
      setLoading(false)
    }
  }

  // ── Logout ─────────────────────────────────────────────────────────────────
  async function logout() {
    try {
      const refreshToken = tokenHelper.getRefreshToken()
      if (refreshToken) await authService.logout(refreshToken)
    } catch {
      // silently ignore
    } finally {
      tokenHelper.clearAll()
      setUser(null)
      setIsAuthenticated(false)
    }
  }


  // ── Forgot Password ────────────────────────────────────────────────────────
  async function forgotPassword(email, newPassword) {
    setLoading(true)
    setError(null)
    try {
      await authService.forgotPassword(email, newPassword)
      return { success: true }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed. Please try again.'
      setError(msg)
      return { success: false, error: msg }
    } finally {
      setLoading(false)
    }
  }
  async function sendOtp(email) {
  setLoading(true)
  setError(null)
  try {
    await authService.sendOtp(email)
    return { success: true }
  } catch (err) {
    const msg = err.response?.data?.message || 'Failed to send OTP. Please try again.'
    setError(msg)
    return { success: false, error: msg }
  } finally {
    setLoading(false)
  }
}

async function verifyOtp(email, otp) {
  setLoading(true)
  setError(null)
  try {
    await authService.verifyOtp(email, otp)
    return { success: true }
  } catch (err) {
    const msg = err.response?.data?.message || 'Invalid or expired OTP.'
    setError(msg)
    return { success: false, error: msg }
  } finally {
    setLoading(false)
  }
}

  // ── Helpers ────────────────────────────────────────────────────────────────
  function clearError()           { setError(null) }
  function clearRegisterSuccess() { setRegisterSuccess(false) }

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      loading,
      error,
      registerSuccess,
      login,
      register,
      logout,
      forgotPassword,
      clearError,
      clearRegisterSuccess,
      sendOtp,
      verifyOtp,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)