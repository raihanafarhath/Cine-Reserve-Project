import { createSlice } from '@reduxjs/toolkit'
import { loginThunk, registerThunk, logoutThunk } from './authThunks'
import { tokenHelper } from '../../utils/tokenHelper'

const savedUser = tokenHelper.getUser()
const savedToken = tokenHelper.getAccessToken()

const initialState = {
  user: savedUser,
  isAuthenticated: !!savedToken,
  loading: false,
  error: null,
  registerSuccess: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      state.user = action.payload.user
      state.isAuthenticated = true
    },
    clearAuth: (state) => {
      state.user = null
      state.isAuthenticated = false
    },
    clearError: (state) => {
      state.error = null
    },
    clearRegisterSuccess: (state) => {
      state.registerSuccess = false
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginThunk.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload
        state.isAuthenticated = true
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      .addCase(registerThunk.fulfilled, (state) => {
        state.registerSuccess = true
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.user = null
        state.isAuthenticated = false
      })
  },
})

export const {
  setCredentials,
  clearAuth,
  clearError,
  clearRegisterSuccess
} = authSlice.actions

export default authSlice.reducer