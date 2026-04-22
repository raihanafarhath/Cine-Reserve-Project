import api from '../utils/axiosInstance'

const searchService = {
  search(keyword, cityId) {
    return api.get('/api/search', { params: { keyword, ...(cityId ? { cityId } : {}) } })
  }
}

export default searchService