import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'

/**
 * useTheatreAdmin
 *
 * Endpoints:
 *   GET  /api/theatres              → AdminTheatreResponseDTO[]
 *   GET  /api/theatres/stats        → TheatreStatsResponseDTO
 *   POST /api/theatres              → body: TheatreCreateRequestDTO
 *   PUT  /api/theatres/:id          → body: TheatreUpdateRequestDTO
 *   PUT  /api/theatres/:id/status   → body: { status: 'ACTIVE'|'INACTIVE'|'CLOSED' }
 *
 *   GET  /api/cities                → AdminCityResponseDTO[] (for city picker)
 *
 * AdminTheatreResponseDTO fields:
 *   theatreId, theatreName, contactNumber, status,
 *   street, area, landmark, pincode,
 *   cityId, cityName, state
 *
 * TheatreStatsResponseDTO fields:
 *   active, inactive, closed, total
 */
export function useTheatreAdmin() {
  const [theatres, setTheatres] = useState([])
  const [cities,   setCities]   = useState([])   // for the city picker in form
  const [stats,    setStats]    = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)
  const [saving,   setSaving]   = useState(false)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [tRes, sRes, cRes] = await Promise.all([
        axiosInstance.get('/api/theatres'),
        axiosInstance.get('/api/theatres/stats'),
        axiosInstance.get('/api/cities'),        // reuse city list for the form dropdown
      ])
      setTheatres(tRes.data.data ?? [])
      setStats(sRes.data.data ?? null)
      // only active cities are valid choices when creating/editing theatres
      setCities((cRes.data.data ?? []).filter(c => c.status === 'ACTIVE'))
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load theatres.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  async function createTheatre(payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.post('/api/theatres', payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to create theatre.' }
    } finally {
      setSaving(false)
    }
  }

  async function updateTheatre(id, payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.put(`/api/theatres/${id}`, payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update theatre.' }
    } finally {
      setSaving(false)
    }
  }

  async function changeStatus(id, newStatus) {
    try {
      await axiosInstance.put(`/api/theatres/${id}/status`, { status: newStatus })
      await fetchAll()
      return { ok: true, newStatus }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update status.' }
    }
  }

  return {
    theatres, cities, stats, loading, error, saving,
    refetch: fetchAll,
    createTheatre, updateTheatre, changeStatus,
  }
}