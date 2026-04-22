import api from "../utils/axiosInstance"
const notificationService = {

  // GET /api/notifications
  getMyNotifications() {
    return api.get('/api/notifications')
  },

  // GET /api/notifications/count  → { unreadCount }
  getUnreadCount() {
    return api.get('/api/notifications/count')
  },

  // PUT /api/notifications/read  — mark ALL as read
  markAllAsRead() {
    return api.put('/api/notifications/read')
  },

  // PUT /api/notifications/{id}/read  — mark one as read
  markOneAsRead(id) {
    return api.put(`/api/notifications/${id}/read`)
  }
}

export default notificationService