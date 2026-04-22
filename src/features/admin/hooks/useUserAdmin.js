import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'

/**
 * useUserAdmin
 *
 * Endpoints:
 *   GET  /api/users              → AdminUserResponseDTO[] (with optional role/status filter)
 *   GET  /api/users/stats        → UserStatsResponseDTO
 *   GET  /api/users/:id          → AdminUserResponseDTO
 *   POST /api/users              → body: AdminUserCreateRequestDTO
 *   PUT  /api/users/:id          → body: AdminUserUpdateRequestDTO
 *   PUT  /api/users/:id/status   → body: { status: 'ACTIVE'|'BLOCKED' }
 *
 * AdminUserResponseDTO fields:
 *   userId, fullName, email, phoneNumber, gender, role, roleId,
 *   status, lastLogin, createdAt, updatedAt, dateOfBirth
 *
 * UserStatsResponseDTO:
 *   totalUsers, customers, admins, activeUsers, blockedUsers
 *
 * Key notes:
 *   - AdminUserCreateRequestDTO uses roleId (integer), not role string
 *   - Role IDs: 1 = ADMIN, 2 = CUSTOMER (check your user_role table)
 *   - Gender is an enum: MALE, FEMALE, OTHER
 *   - UserStatus enum: ACTIVE, BLOCKED
 */
export function useUserAdmin() {
  const [users,   setUsers]   = useState([])
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const [saving,  setSaving]  = useState(false)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [uRes, sRes] = await Promise.all([
        axiosInstance.get('/api/users'),
        axiosInstance.get('/api/users/stats'),
      ])
      setUsers(uRes.data.data ?? [])
      setStats(sRes.data.data ?? null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load users.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  /* ── create user ── */
  async function createUser(payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.post('/api/users', payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to create user.' }
    } finally {
      setSaving(false)
    }
  }

  /* ── update user ── */
  async function updateUser(id, payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.put(`/api/users/${id}`, payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update user.' }
    } finally {
      setSaving(false)
    }
  }

  /* ── toggle status (ACTIVE ↔ BLOCKED) ── */
  async function toggleStatus(id, currentStatus) {
    const newStatus = currentStatus === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE'
    try {
      await axiosInstance.put(`/api/users/${id}/status`, { status: newStatus })
      await fetchAll()
      return { ok: true, newStatus }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update status.' }
    }
  }

  return {
    users, stats, loading, error, saving,
    refetch: fetchAll,
    createUser, updateUser, toggleStatus,
  }
}