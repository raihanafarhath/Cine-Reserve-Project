import api from "../utils/axiosInstance"

const theatreService = {
  getAllTheatres(cityId) {
    const params = cityId ? { cityId } : {}
    return api.get('/api/theatres', { params })
  }
}

export default theatreService