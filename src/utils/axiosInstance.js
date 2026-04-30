import axios from 'axios'
import { tokenHelper } from './tokenHelper'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
})

api.interceptors.request.use(config => {
  const token = tokenHelper.getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res,
  async err => {
    const original = err.config

    // ── Skip refresh for auth endpoints — a 401 there means wrong credentials,
    //    not an expired token. Attempting refresh would fail and redirect to /.
    const isAuthEndpoint = original.url?.includes('/api/auth/')
    if (isAuthEndpoint) return Promise.reject(err)

    if ((err.response?.status === 401 || err.response?.status === 403) && !original._retry) {
      original._retry = true
      try {
        const refreshToken = tokenHelper.getRefreshToken()
        const { data } = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL}/api/auth/refresh`,
          { refreshToken }
        )
        tokenHelper.saveTokens(
          data.data.accessToken,
          data.data.refreshToken
        )
        original.headers.Authorization = `Bearer ${data.data.accessToken}`
        return api(original)
      } catch {
        tokenHelper.clearAll()
        window.location.href = '/'
      }
    }
    return Promise.reject(err)
  }
)

export default api