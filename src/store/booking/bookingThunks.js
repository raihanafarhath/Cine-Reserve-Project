import { createAsyncThunk } from '@reduxjs/toolkit'
import bookingService from '../../services/bookingService'

export const fetchMyBookingsThunk = createAsyncThunk(
  'booking/fetchMyBookings',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await bookingService.getMyBookings()
      return data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load bookings')
    }
  }
)

export const fetchBookingDetailThunk = createAsyncThunk(
  'booking/fetchBookingDetail',
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await bookingService.getMyBookingById(bookingId)
      return data.data
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load booking details')
    }
  }
)

export const fetchTicketThunk = createAsyncThunk(
  'booking/fetchTicket',
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await bookingService.getTicket(bookingId)
      return data.data  // TicketResponseDTO
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load ticket')
    }
  }
)

export const cancelBookingThunk = createAsyncThunk(
  'booking/cancelBooking',
  async (bookingId, { rejectWithValue }) => {
    try {
      const { data } = await bookingService.cancelBooking(bookingId)
      return { bookingId, refund: data.data }
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to cancel booking')
    }
  }
)