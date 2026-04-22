const ACCESS_KEY  = 'cr_access_token'
const REFRESH_KEY = 'cr_refresh_token'
const USER_KEY    = 'cr_user'

export const tokenHelper = {
  saveTokens(accessToken, refreshToken) {
    localStorage.setItem(ACCESS_KEY,  accessToken)
    localStorage.setItem(REFRESH_KEY, refreshToken)
  },
  getAccessToken()  { return localStorage.getItem(ACCESS_KEY) },
  getRefreshToken() { return localStorage.getItem(REFRESH_KEY) },
  saveUser(user)    { localStorage.setItem(USER_KEY, JSON.stringify(user)) },
  getUser() {
    const u = localStorage.getItem(USER_KEY)
    return u ? JSON.parse(u) : null
  },
  clearAll() {
    localStorage.removeItem(ACCESS_KEY)
    localStorage.removeItem(REFRESH_KEY)
    localStorage.removeItem(USER_KEY)
  }
}