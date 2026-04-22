import api from "../utils/axiosInstance"
const seatService = {

  // GET /api/shows/{showId}/seats
  // Returns SeatMapResponseDTO with seats[], availableCount, lockedCount, bookedCount
  getSeatMap(showId) {
    return api.get(`/api/shows/${showId}/seats`)
  },

  // POST /api/shows/{showId}/seats/hold
  // body: { seatIds: [showSeatId, ...] }
  // Returns SeatHoldResponseDTO: heldSeatIds, seatNumbers, totalPrice, lockedUntil
  holdSeats(showId, showSeatIds) {
  return api.post(`/api/shows/${showId}/seats/hold`, { seatIds: showSeatIds })
}
}

export default seatService