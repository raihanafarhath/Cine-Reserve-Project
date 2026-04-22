import api from '../utils/axiosInstance'

const cityService = {
  getAllCities() {
    return api.get('/api/cities')
  }
}

export default cityService