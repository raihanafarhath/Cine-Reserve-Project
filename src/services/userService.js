import api from '../utils/axiosInstance'

const userService = {
  getMyProfile() {
    return api.get('/api/users/profile')
  },
  updateMyProfile(payload) {
    return api.put('/api/users/profile', payload)
  },
}

export default userService