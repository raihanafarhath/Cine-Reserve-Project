import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'

const PER_PAGE = 10

export function useShowAdmin() {
  const [shows,         setShows]         = useState([])
  const [totalElements, setTotalElements] = useState(0)
  const [stats,         setStats]         = useState(null)
  const [movies,        setMovies]        = useState([])
  const [theatres,      setTheatres]      = useState([])
  const [loading,       setLoading]       = useState(true)
  const [error,         setError]         = useState(null)
  const [saving,        setSaving]        = useState(false)
  const [currentPage,   setCurrentPage]   = useState(0)

  const fetchShows = useCallback(async (page = 0, params = {}) => {
    try {
      setLoading(true)
      setError(null)
      const res = await axiosInstance.get('/api/shows', {
        params: { page, size: PER_PAGE, ...params },
      })
      const pageData = res.data.data ?? {}
      setShows(pageData.content ?? [])
      setTotalElements(pageData.totalElements ?? 0)
      setCurrentPage(pageData.number ?? 0)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load shows.')
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchMeta = useCallback(async () => {
    try {
      const [stRes, mRes, tRes] = await Promise.all([
        axiosInstance.get('/api/shows/stats'),
        axiosInstance.get('/api/movies', { params: { page: 0, size: 200 } }),
        axiosInstance.get('/api/theatres'),
      ])
      setStats(stRes.data.data ?? null)

      // handle both paginated ({ content: [...] }) and plain array responses
      const allMovies = mRes.data.data?.content ?? mRes.data.data ?? []
      setMovies(allMovies.filter(m =>
        m.status === 'NOW_SHOWING' || m.status === 'UPCOMING'
      ))
      setTheatres((tRes.data.data ?? []).filter(t => t.status === 'ACTIVE'))
    } catch {
      // meta failing shouldn't block the table
    }
  }, [])

  useEffect(() => {
    Promise.all([fetchShows(0), fetchMeta()])
  }, [fetchShows, fetchMeta])

  function goToPage(page, params = {}) {
    fetchShows(page, params)
  }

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
      await Promise.all([fetchShows(0), fetchMeta()])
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
      await fetchShows(currentPage)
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
      await Promise.all([fetchShows(currentPage), fetchMeta()])
      return { ok: true }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update status.' }
    }
  }

  return {
    shows, totalElements, stats, movies, theatres,
    loading, error, saving,
    currentPage, goToPage,
    refetch: () => fetchShows(currentPage),
    fetchScreensForTheatre,
    createShows, updateShow, updateStatus,
  }
}