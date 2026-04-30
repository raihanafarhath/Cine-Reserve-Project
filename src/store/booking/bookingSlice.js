import { createSlice } from '@reduxjs/toolkit'
import {
  fetchMyBookingsThunk,
  fetchBookingDetailThunk,
  fetchTicketThunk,
  cancelBookingThunk,
} from './bookingThunks'

const initialState = {
  bookings:      [],
  listLoading:   false,
  listError:     null,

  detail:        null,
  detailLoading: false,
  detailError:   null,

  ticket:        null,   // TicketResponseDTO
  ticketLoading: false,
  ticketError:   null,

  cancelLoading: false,
  cancelError:   null,
  cancelSuccess: null,
}

const bookingSlice = createSlice({
  name: 'booking',
  initialState,
  reducers: {
    clearDetail:      (state) => { state.detail = null; state.detailError = null },
    clearTicket:      (state) => { state.ticket = null; state.ticketError = null },
    clearCancelState: (state) => { state.cancelError = null; state.cancelSuccess = null },
  },
  extraReducers: (builder) => {
    builder
      // ── fetchMyBookings ──
      .addCase(fetchMyBookingsThunk.pending,   (state)             => { state.listLoading = true;  state.listError = null })
      .addCase(fetchMyBookingsThunk.fulfilled, (state, { payload }) => { state.listLoading = false; state.bookings = payload })
      .addCase(fetchMyBookingsThunk.rejected,  (state, { payload }) => { state.listLoading = false; state.listError = payload })

      // ── fetchBookingDetail ──
      .addCase(fetchBookingDetailThunk.pending,   (state)             => { state.detailLoading = true;  state.detailError = null; state.detail = null })
      .addCase(fetchBookingDetailThunk.fulfilled, (state, { payload }) => { state.detailLoading = false; state.detail = payload })
      .addCase(fetchBookingDetailThunk.rejected,  (state, { payload }) => { state.detailLoading = false; state.detailError = payload })

      // ── fetchTicket ──
      .addCase(fetchTicketThunk.pending,   (state)             => { state.ticketLoading = true;  state.ticketError = null; state.ticket = null })
      .addCase(fetchTicketThunk.fulfilled, (state, { payload }) => { state.ticketLoading = false; state.ticket = payload })
      .addCase(fetchTicketThunk.rejected,  (state, { payload }) => { state.ticketLoading = false; state.ticketError = payload })

      // ── cancelBooking ──
      .addCase(cancelBookingThunk.pending,   (state)             => { state.cancelLoading = true;  state.cancelError = null })
      .addCase(cancelBookingThunk.fulfilled, (state, { payload }) => {
        state.cancelLoading = false
        state.cancelSuccess = payload.refund?.message || 'Booking cancelled.'
        const idx = state.bookings.findIndex(b => b.bookingId === payload.bookingId)
        if (idx !== -1) state.bookings[idx].status = 'CANCELLED'
        if (state.detail?.bookingId === payload.bookingId) state.detail.status = 'CANCELLED'
      })
      .addCase(cancelBookingThunk.rejected,  (state, { payload }) => { state.cancelLoading = false; state.cancelError = payload })
  },
})

export const { clearDetail, clearTicket, clearCancelState } = bookingSlice.actions
export default bookingSlice.reducer