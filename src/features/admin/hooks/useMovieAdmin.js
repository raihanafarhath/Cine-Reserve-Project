import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'

const PER_PAGE = 10

export function useMovieAdmin() {
  const [movies,        setMovies]        = useState([])
  const [totalElements, setTotalElements] = useState(0)
  const [stats,         setStats]         = useState(null)
  const [loading,       setLoading]       = useState(true)
  const [error,         setError]         = useState(null)
  const [saving,        setSaving]        = useState(false)

  // page is 0-based for Spring, but AdminMoviePage uses 1-based — we convert inside
  const [currentPage, setCurrentPage] = useState(0)

  const fetchMovies = useCallback(async (page = 0, params = {}) => {
    try {
      setLoading(true)
      setError(null)
      const mRes = await axiosInstance.get('/api/movies', {
        params: { page, size: PER_PAGE, ...params },
      })
      // Spring Page wraps data: { content, totalElements, totalPages, number, size }
      const pageData = mRes.data.data ?? {}
      setMovies(pageData.content ?? [])
      setTotalElements(pageData.totalElements ?? 0)
      setCurrentPage(pageData.number ?? 0)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load movies.')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchStats = useCallback(async () => {
    try {
      const sRes = await axiosInstance.get('/api/movies/stats')
      setStats(sRes.data.data ?? null)
    } catch {
      // stats failing shouldn't block the table
    }
  }, [])

  // on mount — fetch page 0 + stats in parallel
  useEffect(() => {
    Promise.all([fetchMovies(0), fetchStats()])
  }, [fetchMovies, fetchStats])

  // called by AdminMoviePage when page or filters change
  function goToPage(page, params = {}) {
    fetchMovies(page, params)
  }

  async function createMovie(payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.post('/api/movies', payload)
      // after create, refresh page 0 + stats
      await Promise.all([fetchMovies(0), fetchStats()])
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
      // refresh current page so edits are visible
      await fetchMovies(currentPage)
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
      await Promise.all([fetchMovies(currentPage), fetchStats()])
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
    movies, totalElements, stats, loading, error, saving,
    currentPage,
    goToPage,
    refetch: () => fetchMovies(currentPage),
    createMovie, updateMovie, updateStatus, toggleStatus,
  }
}