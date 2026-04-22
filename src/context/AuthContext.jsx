import { createContext, useContext, useEffect, useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { logoutThunk } from '../store/auth/authThunks'
import { tokenHelper } from '../utils/tokenHelper'
import { setCredentials } from '../store/auth/authSlice'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const dispatch = useDispatch()
  const { user, isAuthenticated } = useSelector(s => s.auth)

  const [loading, setLoading] = useState(true) // ✅ NEW

  useEffect(() => {
    const savedUser = tokenHelper.getUser()
    const token = tokenHelper.getAccessToken()

    if (savedUser && token) {
      dispatch(setCredentials({ user: savedUser }))
    }

    setLoading(false) // ✅ IMPORTANT
  }, [dispatch])

  const logout = () => dispatch(logoutThunk())

  return (
    <AuthContext.Provider value={{ user, isAuthenticated, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)