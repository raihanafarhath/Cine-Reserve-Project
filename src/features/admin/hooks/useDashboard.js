import { useEffect, useState } from 'react'
import axiosInstance from '../../../utils/axiosInstance'

/**
 * Fetches all four dashboard endpoints in parallel.
 * Returns: { stats, revenueChart, recentShows, recentPayments, loading, error }
 *
 * Backend DTOs:
 *  stats          → DashboardStatsResponseDTO
 *  revenueChart   → RevenueChartResponseDTO  { entries[], totalDisplayed }
 *  recentShows    → RecentShowsResponseDTO    { shows[] }
 *  recentPayments → RecentPaymentsResponseDTO { payments[] }
 */
export function useDashboard() {
  const [stats,          setStats]          = useState(null)
  const [revenueChart,   setRevenueChart]   = useState(null)
  const [recentShows,    setRecentShows]    = useState([])
  const [recentPayments, setRecentPayments] = useState([])
  const [loading,        setLoading]        = useState(true)
  const [error,          setError]          = useState(null)

  useEffect(() => {
    let cancelled = false

    async function fetchAll() {
      try {
        setLoading(true)
        setError(null)

        const [sRes, rRes, shRes, pRes] = await Promise.all([
          axiosInstance.get('/api/admin/dashboard/stats'),
          axiosInstance.get('/api/admin/dashboard/charts/revenue'),
          axiosInstance.get('/api/admin/dashboard/recent/shows'),
          axiosInstance.get('/api/admin/dashboard/recent/payments'),
        ])

        if (cancelled) return

        setStats(sRes.data.data)
        setRevenueChart(rRes.data.data)
        setRecentShows(shRes.data.data?.shows   ?? [])
        setRecentPayments(pRes.data.data?.payments ?? [])
      } catch (err) {
        if (!cancelled) {
          setError(err?.response?.data?.message || 'Failed to load dashboard data.')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    fetchAll()
    return () => { cancelled = true }
  }, [])

  return { stats, revenueChart, recentShows, recentPayments, loading, error }
}