import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'
export function useCityAdmin() {
  const [cities,  setCities]  = useState([])
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const [saving,  setSaving]  = useState(false)

  /* ── fetch all cities + stats in parallel ── */
  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [cRes, sRes] = await Promise.all([
        axiosInstance.get('/api/cities'),
        axiosInstance.get('/api/cities/stats'),
      ])
      setCities(cRes.data.data ?? [])
      setStats(sRes.data.data ?? null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load cities.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  /* ── create city ── */
  async function createCity(payload) {
    // payload: { cityName, state }
    setSaving(true)
    try {
      const res = await axiosInstance.post('/api/cities', payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to create city.' }
    } finally {
      setSaving(false)
    }
  }

  /* ── update city ── */
  async function updateCity(id, payload) {
    // payload: { cityName, state }
    setSaving(true)
    try {
      const res = await axiosInstance.put(`/api/cities/${id}`, payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update city.' }
    } finally {
      setSaving(false)
    }
  }

  /* ── toggle status ── */
  async function toggleStatus(id, currentStatus) {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try {
      await axiosInstance.put(`/api/cities/${id}/status`, { status: newStatus })
      await fetchAll()
      return { ok: true, newStatus }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update status.' }
    }
  }

  return {
    cities,
    stats,
    loading,
    error,
    saving,
    refetch: fetchAll,
    createCity,
    updateCity,
    toggleStatus,
  }
}