import { useState, useEffect, useCallback } from 'react'
import axiosInstance from '../../../utils/axiosInstance'
import { tokenHelper } from '../../../utils/tokenHelper'

export function useScreenAdmin() {
  const [screens,  setScreens]  = useState([])
  const [theatres, setTheatres] = useState([])
  const [cities,   setCities]   = useState([])
  const [stats,    setStats]    = useState(null)
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState(null)
  const [saving,   setSaving]   = useState(false)

  const fetchAll = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const [tRes, cRes] = await Promise.all([
        axiosInstance.get('/api/theatres'),
        axiosInstance.get('/api/cities'),
      ])

      const allTheatres    = tRes.data.data ?? []
      const allCities      = cRes.data.data ?? []
      const activeTheatres = allTheatres.filter(t => t.status === 'ACTIVE')

      setTheatres(activeTheatres)
      setCities(allCities.filter(c => c.status === 'ACTIVE'))

      if (activeTheatres.length === 0) {
        setScreens([])
        setStats({ totalScreens: 0, activeScreens: 0 })
        return
      }

      const screenResults = await Promise.allSettled(
        activeTheatres.map(t =>
          axiosInstance.get(`/api/theatres/${t.theatreId}/screens`)
        )
      )

      const flat = []
      screenResults.forEach((result, idx) => {
        if (result.status !== 'fulfilled') return
        const theatre = activeTheatres[idx]
        const city    = allCities.find(c => c.cityId === theatre.cityId) || {}
        const list    = result.value.data.data ?? []
        list.forEach(sc => {
          flat.push({
            ...sc,
            cityId:   city.cityId   || theatre.cityId,
            cityName: city.cityName || '',
            state:    city.state    || '',
            status:   sc.isDeleted ? 'INACTIVE' : 'ACTIVE',
          })
        })
      })

      setScreens(flat)
      const total  = flat.length
      const active = flat.filter(s => !s.isDeleted).length
      setStats({ totalScreens: total, activeScreens: active })

    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load screens.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  async function createScreen(theatreId, payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.post(
        `/api/theatres/${theatreId}/screens`,
        payload
      )
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to create screen.' }
    } finally {
      setSaving(false)
    }
  }

  async function updateScreen(screenId, payload) {
    setSaving(true)
    try {
      const res = await axiosInstance.put(`/api/screens/${screenId}`, payload)
      await fetchAll()
      return { ok: true, data: res.data.data }
    } catch (err) {
      return { ok: false, message: err?.response?.data?.message || 'Failed to update screen.' }
    } finally {
      setSaving(false)
    }
  }

  async function toggleScreen(screenId, isCurrentlyDeleted) {
    // isCurrentlyDeleted=true  → screen is INACTIVE → activate   → send active: true
    // isCurrentlyDeleted=false → screen is ACTIVE   → deactivate → send active: false
    const newActive = isCurrentlyDeleted === true

    const baseURL = import.meta.env.VITE_API_BASE_URL || ''
    const token   = tokenHelper.getAccessToken()

    try {
      const res = await fetch(`${baseURL}/api/screens/${screenId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ active: newActive }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        return {
          ok: false,
          message: data?.message || `Failed to update status (${res.status}).`,
        }
      }

      await fetchAll()
      return { ok: true, nowActive: newActive }
    } catch (err) {
      return { ok: false, message: 'Network error — failed to update screen status.' }
    }
  }

  return {
    screens, theatres, cities, stats, loading, error, saving,
    refetch: fetchAll,
    createScreen, updateScreen, toggleScreen,
  }
}