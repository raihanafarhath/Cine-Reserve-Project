import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'

/**
 * usePaymentAdmin
 *
 * Endpoints:
 *   GET  /api/payments        → PaymentResponseDTO[]  (admin — all payments)
 *   GET  /api/payments/stats  → PaymentStatsResponseDTO
 *   GET  /api/payments/:id    → PaymentResponseDTO    (admin — any payment)
 *
 * Note: There is NO refund endpoint exposed in PaymentController for admin.
 * The HTML reference's "Issue Refund" was a localStorage mock.
 * Payments are READ-ONLY from the admin panel — no create/edit/delete.
 *
 * PaymentResponseDTO fields (inferred from Payment entity + PaymentController):
 *   paymentId, bookingId, amount, paymentMode, paymentStatus,
 *   paymentTime, refundTime, gatewayProvider, gatewayTransactionId,
 *   customerName, customerEmail  (likely from mapper joining Booking → User)
 *
 * PaymentStatsResponseDTO fields (inferred from HTML reference):
 *   totalRevenue, pendingCount, failedCount, refundedAmount
 *   (actual field names depend on your PaymentStatsResponseDTO — adjust if needed)
 */
export function usePaymentAdmin() {
  const [payments, setPayments] = useState([])
  const [stats,    setStats]    = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [pRes, sRes] = await Promise.all([
        axiosInstance.get('/api/payments'),
        axiosInstance.get('/api/payments/stats'),
      ])
      setPayments(pRes.data.data ?? [])
      setStats(sRes.data.data ?? null)
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load payments.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  return {
    payments, stats, loading, error,
    refetch: fetchAll,
  }
}