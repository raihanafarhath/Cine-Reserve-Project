import api from '../utils/axiosInstance'

const movieService = {
  getTrending() {
    return api.get('/api/movies/trending')
  },
  getAll(params = {}) {
    return api.get('/api/movies', { params })
  },
  getById(id) {
    return api.get(`/api/movies/${id}`)
  }
}

export default movieService