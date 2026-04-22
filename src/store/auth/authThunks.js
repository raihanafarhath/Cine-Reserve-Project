import { createAsyncThunk } from '@reduxjs/toolkit'
import authService from "../../services/authService"
import { tokenHelper } from '../../utils/tokenHelper'

export const loginThunk = createAsyncThunk(
  'auth/login',
  async ({ email, password }, { rejectWithValue }) => {
    try {
      const { data } = await authService.login(email, password)

      const { accessToken, refreshToken, ...user } = data.data

      tokenHelper.saveTokens(accessToken, refreshToken)
      tokenHelper.saveUser(user)

      return user 
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Login failed. Please try again.'
      )
    }
  }
)

export const registerThunk = createAsyncThunk(
  'auth/register',
  async (payload, { rejectWithValue }) => {
    try {
      await authService.register(payload)
      return true
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Registration failed. Please try again.'
      )
    }
  }
)

export const logoutThunk = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      const refreshToken = tokenHelper.getRefreshToken()
      if (refreshToken) await authService.logout(refreshToken)
      tokenHelper.clearAll()
    } catch {
      tokenHelper.clearAll()
    }
  }
)

export const forgotPasswordThunk = createAsyncThunk(
  'auth/forgotPassword',
  async ({ email, newPassword }, { rejectWithValue }) => {
    try {
      await authService.forgotPassword(email, newPassword)
      return true
    } catch (err) {
      return rejectWithValue(
        err.response?.data?.message || 'Failed. Please try again.'
      )
    }
  }
)