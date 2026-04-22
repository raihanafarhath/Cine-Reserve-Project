import api from "../utils/axiosInstance"
const showService = {

  // GET /api/movies/{id}/shows?date=YYYY-MM-DD
  // Used by MovieShowsPage — returns shows grouped by theatre for a movie
  getShowsByMovie(movieId, date) {
    const params = date ? { date } : {}
    return api.get(`/api/movies/${movieId}/shows`, { params })
  },

  // GET /api/theatres/{id}/shows?date=YYYY-MM-DD
  // Used by TheatreShowsPage — returns shows grouped by movie for a theatre
  getShowsByTheatre(theatreId, date) {
    const params = date ? { date } : {}
    return api.get(`/api/theatres/${theatreId}/shows`, { params })
  },

  // GET /api/shows/{id}  → ShowDetailResponseDTO  (used on booking/seat page)
  getShowById(showId) {
    return api.get(`/api/shows/${showId}`)
  }
}

export default showService