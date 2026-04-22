import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'

export function useShowAdmin() {
  const [shows,    setShows]    = useState([])
  const [stats,    setStats]    = useState(null)
  const [movies,   setMovies]   = useState([])
  const [theatres, setTheatres] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)
  const [saving,   setSaving]   = useState(false)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [shRes, stRes, mRes, tRes] = await Promise.all([
        axiosInstance.get('/api/shows'),
        axiosInstance.get('/api/shows/stats'),
        axiosInstance.get('/api/movies'),
        axiosInstance.get('/api/theatres'),
      ])
      setShows(shRes.data.data ?? [])
      setStats(stRes.data.data ?? null)

      // ✅ Fixed: backend enum is NOW_SHOWING not RUNNING
      const allMovies = mRes.data.data ?? []
      setMovies(allMovies.filter(m =>
        m.status === 'NOW_SHOWING' || m.status === 'UPCOMING'
      ))

      setTheatres((tRes.data.data ?? []).filter(t => t.status === 'ACTIVE'))
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load shows.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  async function fetchScreensForTheatre(theatreId) {
    try {
      const res = await axiosInstance.get(`/api/theatres/${theatreId}/screens`)
      return (res.data.data ?? []).filter(s => !s.isDeleted)
    } catch {
      return []
    }
  }

  async function createShows(payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.post('/api/shows', payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to create shows.' }
    } finally {
      setSaving(false)
    }
  }

  async function updateShow(id, payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.put(`/api/shows/${id}`, payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update show.' }
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(id, status, cancellationReason = null) {
    try {
      const body = { status }
      if (cancellationReason) body.cancellationReason = cancellationReason
      await axiosInstance.put(`/api/shows/${id}/status`, body)
      await fetchAll()
      return { ok: true }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update status.' }
    }
  }

  return {
    shows, stats, movies, theatres, loading, error, saving,
    refetch: fetchAll,
    fetchScreensForTheatre,
    createShows, updateShow, updateStatus,
  }
}