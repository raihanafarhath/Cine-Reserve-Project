import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'

export function useMovieAdmin() {
  const [movies,  setMovies]  = useState([])
  const [stats,   setStats]   = useState(null)
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState(null)
  const [saving,  setSaving]  = useState(false)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [mRes, sRes] = await Promise.all([
        axiosInstance.get('/api/movies'),
        axiosInstance.get('/api/movies/stats'),
      ])
      setMovies(mRes.data.data ?? [])
      setStats(sRes.data.data ?? null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load movies.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  async function createMovie(payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.post('/api/movies', payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to create movie.' }
    } finally {
      setSaving(false)
    }
  }

  async function updateMovie(id, payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.put(`/api/movies/${id}`, payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update movie.' }
    } finally {
      setSaving(false)
    }
  }

  async function updateStatus(id, newStatus) {
    try {
      await axiosInstance.put(`/api/movies/${id}/status`, { status: newStatus })
      await fetchAll()
      return { ok: true, newStatus }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update status.' }
    }
  }

  // Cycles: NOW_SHOWING → ENDED → UPCOMING → NOW_SHOWING
  async function toggleStatus(id, currentStatus) {
    const cycle = {
      NOW_SHOWING: 'ENDED',
      ENDED:       'UPCOMING',
      UPCOMING:    'NOW_SHOWING',
    }
    const newStatus = cycle[currentStatus] ?? 'UPCOMING'
    return updateStatus(id, newStatus)
  }

  return {
    movies, stats, loading, error, saving,
    refetch: fetchAll,
    createMovie, updateMovie, updateStatus, toggleStatus,
  }
}