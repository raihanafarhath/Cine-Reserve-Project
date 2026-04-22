import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'

/**
 * useCouponAdmin
 *
 * Endpoints:
 *   GET  /api/coupons              → AdminCouponResponseDTO[]
 *   POST /api/coupons              → body: CouponCreateRequestDTO
 *   PUT  /api/coupons/:id          → body: CouponUpdateRequestDTO
 *   PUT  /api/coupons/:id/status?active=true|false
 *
 * AdminCouponResponseDTO fields:
 *   couponId, couponCode, description, discountType (PERCENTAGE|FLAT),
 *   discountValue, minBookingAmount, maxDiscountAmount,
 *   expiryDate, usageLimit, usedCount, isActive, createdAt
 *
 * Key backend notes:
 *   - Status toggle uses query param: PUT /api/coupons/:id/status?active=true
 *   - CouponCreateRequestDTO requires: couponCode, discountType, discountValue,
 *     minBookingAmount, expiryDate, usageLimit
 *   - CouponUpdateRequestDTO: no couponCode (cannot change), all others editable
 *   - discountType enum: PERCENTAGE | FLAT
 */
export function useCouponAdmin() {
  const [coupons,  setCoupons]  = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)
  const [saving,   setSaving]   = useState(false)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await axiosInstance.get('/api/coupons')
      setCoupons(res.data.data ?? [])
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load coupons.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  /* ── create ── */
  async function createCoupon(payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.post('/api/coupons', payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to create coupon.' }
    } finally {
      setSaving(false)
    }
  }

  /* ── update (no couponCode change allowed) ── */
  async function updateCoupon(id, payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.put(`/api/coupons/${id}`, payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update coupon.' }
    } finally {
      setSaving(false)
    }
  }

  /* ── toggle active status — uses query param ── */
  async function toggleStatus(id, currentActive) {
    const newActive = !currentActive
    try {
      // Backend: PUT /api/coupons/:id/status?active=true|false
      await axiosInstance.put(`/api/coupons/${id}/status?active=${newActive}`)
      await fetchAll()
      return { ok: true, nowActive: newActive }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update status.' }
    }
  }

  return {
    coupons, loading, error, saving,
    refetch: fetchAll,
    createCoupon, updateCoupon, toggleStatus,
  }
}