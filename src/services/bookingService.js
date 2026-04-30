import api from '../utils/axiosInstance'

const bookingService = {

  // GET /api/bookings — backend returns own bookings for CUSTOMER role
  getMyBookings() {
    return api.get('/api/bookings')
  },

  // GET /api/bookings/{bookingId} — returns BookingDetailResponseDTO
  getMyBookingById(bookingId) {
    return api.get(`/api/bookings/${bookingId}`)
  },

  // GET /api/bookings/{bookingId}/ticket — returns TicketResponseDTO
  getTicket(bookingId) {
    return api.get(`/api/bookings/${bookingId}/ticket`)
  },

  // PUT /api/bookings/{bookingId}/cancel — returns RefundResponseDTO
  cancelBooking(bookingId) {
    return api.put(`/api/bookings/${bookingId}/cancel`)
  },

}

export default bookingService