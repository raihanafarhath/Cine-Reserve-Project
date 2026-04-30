import { useState, useMemo, useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

import AdminLayout      from '../components/AdminLayout'
import AdminBreadcrumb  from '../components/AdminBreadcrumb'
import AdminStatCard    from '../components/AdminStatCard'
import AdminFilterBar   from '../components/AdminFilterBar'
import AdminPagination  from '../components/AdminPagination'
import AdminFormModal   from '../components/AdminFormModal'
import AdminViewModal   from '../components/AdminViewModal'
import AdminStatusBadge from '../components/AdminStatusBadge'
import AdminToast       from '../components/AdminToast'
import ShowForm         from '../components/ShowForm'
import ShowCancelModal  from '../components/ShowCancelModal'
import { useShowAdmin } from '../hooks/useShowAdmin'

const PER_PAGE = 10

const EMPTY_ADD = {
  movieId: '', state: '', cityId: '', theatreId: '', screenId: '',
  _screenSeats: null, startDate: '', endDate: '', startTime: '', endTime: '',
  basePrice: '',
  seatPricing: { REGULAR: '', PREMIUM: '', VIP: '' },
}

const EMPTY_EDIT = {
  showDate: '', startTime: '', endTime: '',
  basePrice: '', screenId: '',
  seatPricing: { REGULAR: '', PREMIUM: '', VIP: '' },
}

/* ── helpers ── */
function fmtTime(t) { return t ? String(t).slice(0, 5) : '—' }
function fmtDate(d) {
  if (!d) return '—'
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}
function fmtRupee(n) { return n != null ? `₹${Number(n).toLocaleString('en-IN')}` : '—' }

/* ── validation (unchanged) ── */
function validateSeatPricing(sp) {
  const errs = {}
  ;['REGULAR', 'PREMIUM', 'VIP'].forEach(k => {
    const val = sp?.[k]
    if (val === '' || val === null || val === undefined) {
      errs[k] = `${k} price is required.`
    } else {
      const num = Number(val)
      if (isNaN(num) || num < 0) errs[k] = 'Must be 0 or more.'
    }
  })
  return errs
}

function validateAdd(v) {
  const e = {}
  if (!v.movieId)   e.movieId   = 'Please select a movie.'
  if (!v.screenId)  e.screenId  = 'Please select a screen.'
  if (!v.startDate) e.startDate = 'Start date is required.'
  if (!v.endDate)   e.endDate   = 'End date is required.'
  else if (v.endDate < v.startDate) e.endDate = 'End date must be on or after start date.'
  if (!v.startTime) e.startTime = 'Start time is required.'
  if (!v.endTime)   e.endTime   = 'End time is required.'
  else if (v.endTime <= v.startTime) e.endTime = 'End time must be after start time.'
  const bp = Number(v.basePrice)
  if (v.basePrice === '' || isNaN(bp) || bp < 0) e.basePrice = 'Base price must be 0 or more.'
  const spErrs = validateSeatPricing(v.seatPricing)
  if (Object.keys(spErrs).length) e.seatPricing = spErrs
  return e
}

function validateEdit(v) {
  const e = {}
  if (!v.showDate)  e.showDate  = 'Show date is required.'
  if (!v.startTime) e.startTime = 'Start time is required.'
  if (!v.endTime)   e.endTime   = 'End time is required.'
  else if (v.endTime <= v.startTime) e.endTime = 'End time must be after start time.'
  const bp = Number(v.basePrice)
  if (v.basePrice === '' || isNaN(bp) || bp < 0) e.basePrice = 'Base price must be 0 or more.'
  if (!v.screenId || isNaN(Number(v.screenId)) || Number(v.screenId) < 1)
    e.screenId = 'Valid screen ID is required.'
  const sp = v.seatPricing || {}
  const spErrs = {}
  ;['REGULAR', 'PREMIUM', 'VIP'].forEach(k => {
    if (sp[k] !== '' && sp[k] !== undefined && sp[k] !== null) {
      const val = Number(sp[k])
      if (isNaN(val) || val < 0) spErrs[k] = 'Must be 0 or more.'
    }
  })
  if (Object.keys(spErrs).length) e.seatPricing = spErrs
  return e
}

/* ── build API payloads (unchanged) ── */
function buildAddPayload(v) {
  const pricing = {}
  ;['REGULAR', 'PREMIUM', 'VIP'].forEach(k => { pricing[k] = Number(v.seatPricing[k]) })
  return {
    movieId:     Number(v.movieId),
    screenId:    Number(v.screenId),
    startDate:   v.startDate,
    endDate:     v.endDate,
    startTime:   v.startTime.length === 5 ? v.startTime + ':00' : v.startTime,
    endTime:     v.endTime.length   === 5 ? v.endTime   + ':00' : v.endTime,
    basePrice:   Number(v.basePrice),
    seatPricing: pricing,
  }
}

function buildEditPayload(v) {
  const pricing = {}
  ;['REGULAR', 'PREMIUM', 'VIP'].forEach(k => {
    if (v.seatPricing?.[k] !== '' && v.seatPricing?.[k] != null)
      pricing[k] = Number(v.seatPricing[k])
  })
  return {
    showDate:  v.showDate,
    startTime: v.startTime.length === 5 ? v.startTime + ':00' : v.startTime,
    endTime:   v.endTime.length   === 5 ? v.endTime   + ':00' : v.endTime,
    basePrice: Number(v.basePrice),
    screenId:  Number(v.screenId),
    ...(Object.keys(pricing).length > 0 && { seatPricing: pricing }),
  }
}

export default function AdminShowPage() {
  const [searchParams] = useSearchParams()
  const {
    shows, totalElements, stats, movies, theatres,
    loading, error, saving,
    currentPage, goToPage,
    fetchScreensForTheatre, createShows, updateShow, updateStatus,
  } = useShowAdmin()

  /* ── filter state ── */
  const [search,        setSearch]        = useState(searchParams.get('q') || '')
  const [filterTheatre, setFilterTheatre] = useState('')
  const [filterStatus,  setFilterStatus]  = useState('')
  const [filterDate,    setFilterDate]    = useState('')

  /* ── modal state ── */
  const [addModal,    setAddModal]    = useState(false)
  const [editModal,   setEditModal]   = useState(false)
  const [viewModal,   setViewModal]   = useState(false)
  const [cancelModal, setCancelModal] = useState(false)

  /* ── targets ── */
  const [addForm,      setAddForm]      = useState(EMPTY_ADD)
  const [editForm,     setEditForm]     = useState(EMPTY_EDIT)
  const [formErrors,   setFormErrors]   = useState({})
  const [editTarget,   setEditTarget]   = useState(null)
  const [viewTarget,   setViewTarget]   = useState(null)
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelStatus, setCancelStatus] = useState('CANCELLED')
  const [cancelling,   setCancelling]   = useState(false)

  /* ── toast ── */
  const [toast, setToast] = useState(null)
  const showToast = (message, type = 'success') => setToast({ message, type })

  const stableFetchScreens = useCallback(
    (id) => fetchScreensForTheatre(id),
    [fetchScreensForTheatre]
  )

  /* ── unique theatres/dates derived from current page (for dropdowns) ── */
  const uniqueTheatres = useMemo(() =>
    [...new Map(shows.map(s => [s.theatreId, { theatreId: s.theatreId, theatreName: s.theatreName }])).values()]
      .sort((a, b) => a.theatreName.localeCompare(b.theatreName))
  , [shows])

  const uniqueDates = useMemo(() =>
    [...new Set(shows.map(s => String(s.showDate)))].sort().reverse()
  , [shows])

  /* ── build server params from current filters ── */
  function buildParams(overrides = {}) {
    const p = { ...overrides }
    if (filterTheatre) p.theatreId = filterTheatre
    if (filterStatus)  p.status    = filterStatus
    if (filterDate)    p.date      = filterDate
    // note: search (movie name) isn't a direct backend param for shows —
    // the backend filters by movieId/theatreId/date. Search stays client-side below.
    return p
  }

  /* ── search is client-side (no movieId search endpoint for shows) ── */
  const displayedShows = useMemo(() => {
    if (!search.trim()) return shows
    const q = search.toLowerCase().trim()
    return shows.filter(s =>
      s.movieName?.toLowerCase().includes(q) ||
      s.theatreName?.toLowerCase().includes(q) ||
      s.screenName?.toLowerCase().includes(q)
    )
  }, [shows, search])

  /* ── filter change handlers — all reset to page 0 on server ── */
  function handleSearchChange(val) {
    setSearch(val)
    // search is client-side — no server call needed
  }

  function handleTheatreChange(val) {
    setFilterTheatre(val)
    const params = {}
    if (val)          params.theatreId = val
    if (filterStatus) params.status    = filterStatus
    if (filterDate)   params.date      = filterDate
    goToPage(0, params)
  }

  function handleStatusChange(val) {
    setFilterStatus(val)
    const params = {}
    if (filterTheatre) params.theatreId = filterTheatre
    if (val)           params.status    = val
    if (filterDate)    params.date      = filterDate
    goToPage(0, params)
  }

  function handleDateChange(val) {
    setFilterDate(val)
    const params = {}
    if (filterTheatre) params.theatreId = filterTheatre
    if (filterStatus)  params.status    = filterStatus
    if (val)           params.date      = val
    goToPage(0, params)
  }

  function handlePageChange(uiPage) {
    goToPage(uiPage - 1, buildParams())
  }

  /* ── form change handlers (unchanged) ── */
  function handleAddChange(field, value) {
    setAddForm(prev => {
      const updated = { ...prev, [field]: value }
      if (field === 'state')     { updated.cityId = ''; updated.theatreId = ''; updated.screenId = '' }
      if (field === 'cityId')    { updated.theatreId = ''; updated.screenId = '' }
      if (field === 'theatreId') { updated.screenId = '' }
      return updated
    })
    if (field === 'seatPricing') {
      setFormErrors(prev => ({ ...prev, seatPricing: {} }))
    } else if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  function handleEditChange(field, value) {
    setEditForm(prev => ({ ...prev, [field]: value }))
    if (field === 'seatPricing') {
      setFormErrors(prev => ({ ...prev, seatPricing: {} }))
    } else if (formErrors[field]) {
      setFormErrors(prev => ({ ...prev, [field]: '' }))
    }
  }

  /* ── open modals (unchanged) ── */
  function openAdd() { setAddForm(EMPTY_ADD); setFormErrors({}); setAddModal(true) }

  function openEdit(show) {
    setEditForm({
      showDate:    String(show.showDate || ''),
      startTime:   fmtTime(show.startTime),
      endTime:     fmtTime(show.endTime),
      basePrice:   show.basePrice ?? '',
      screenId:    show.screenId  ?? '',
      seatPricing: show.pricingBySeatType
        ? Object.fromEntries(['REGULAR', 'PREMIUM', 'VIP'].map(k => [k, show.pricingBySeatType[k] ?? '']))
        : { REGULAR: '', PREMIUM: '', VIP: '' },
    })
    setFormErrors({})
    setEditTarget(show)
    setEditModal(true)
  }

  function openView(show)            { setViewTarget(show); setViewModal(true) }
  function openStatusChange(show, s) { setCancelTarget(show); setCancelStatus(s); setCancelModal(true) }

  /* ── submit add ── */
  async function handleAdd() {
    const errs = validateAdd(addForm)
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    const result = await createShows(buildAddPayload(addForm))
    if (result.ok) {
      setAddModal(false)
      const d = result.data
      showToast(d.message || `${d.totalCreated} show(s) created!`)
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── submit edit ── */
  async function handleEdit() {
    const errs = validateEdit(editForm)
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    const result = await updateShow(editTarget.showId, buildEditPayload(editForm))
    if (result.ok) {
      setEditModal(false)
      showToast('Show updated successfully!')
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── confirm status change ── */
  async function handleStatusChange(reason) {
    if (!cancelTarget) return
    setCancelling(true)
    const result = await updateStatus(cancelTarget.showId, cancelStatus, reason)
    setCancelling(false)
    setCancelModal(false)
    if (result.ok) {
      showToast(`Show marked ${cancelStatus}.`, cancelStatus === 'CANCELLED' ? 'info' : 'success')
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── status action buttons (unchanged) ── */
  function statusActions(show) {
    if (show.status === 'SCHEDULED') {
      return [
        { label: 'Complete', icon: 'bi-check2-circle', status: 'COMPLETED' },
        { label: 'Cancel',   icon: 'bi-x-circle',      status: 'CANCELLED' },
      ]
    }
    if (show.status === 'CANCELLED') {
      return [{ label: 'Re-schedule', icon: 'bi-arrow-clockwise', status: 'SCHEDULED' }]
    }
    return []
  }

  /* ── view fields (unchanged) ── */
  const viewFields = viewTarget ? [
    { label: 'Show ID',    value: `#${viewTarget.showId}` },
    { label: 'Status',     value: <AdminStatusBadge status={viewTarget.status} /> },
    { label: 'Movie',      value: viewTarget.movieName },
    { label: 'City',       value: viewTarget.cityName },
    { label: 'Theatre',    value: viewTarget.theatreName },
    { label: 'Screen',     value: viewTarget.screenName },
    { label: 'Date',       value: fmtDate(viewTarget.showDate) },
    { label: 'Start Time', value: fmtTime(viewTarget.startTime) },
    { label: 'End Time',   value: fmtTime(viewTarget.endTime) },
    { label: 'Base Price', value: fmtRupee(viewTarget.basePrice) },
    ...(viewTarget.pricingBySeatType
      ? Object.entries(viewTarget.pricingBySeatType).map(([k, v]) => ({
          label: `${k} Price`, value: fmtRupee(v),
        }))
      : []),
    ...(viewTarget.cancellationReason
      ? [{ label: 'Cancel Reason', value: viewTarget.cancellationReason, full: true }]
      : []),
  ] : []

  return (
    <AdminLayout>
      <AdminBreadcrumb crumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Show Management' },
      ]} />

      <div className="adm-content">
        <div className="pg-header">
          <div className="pg-title">Show Management</div>
          <div className="pg-actions">
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="bi bi-plus-lg"></i> Add Show
            </button>
          </div>
        </div>

        {error && (
          <div style={{
            background: '#fff0f0', border: '1px solid var(--red)',
            borderRadius: 8, color: 'var(--red)',
            padding: '10px 16px', marginBottom: 20, fontSize: '.85rem',
          }}>
            <i className="bi bi-exclamation-triangle-fill"></i> {error}
          </div>
        )}

        {/* STAT CARDS */}
        <div className="stats" style={{ gridTemplateColumns: 'repeat(5,1fr)' }}>
          <AdminStatCard icon="bi-calendar-check-fill" label="Scheduled" value={stats?.scheduled}  sub="Upcoming"    loading={loading} />
          <AdminStatCard icon="bi-sun-fill"            label="Today"      value={stats?.todayShows} sub="Shows today" loading={loading} />
          <AdminStatCard icon="bi-check2-all"          label="Completed"  value={stats?.completed}  sub="Past shows"  loading={loading} />
          <AdminStatCard icon="bi-x-circle-fill"       label="Cancelled"  value={stats?.cancelled}  sub="Cancelled"   loading={loading} />
          <AdminStatCard icon="bi-collection-play"     label="Total"      value={stats?.total}      sub="All shows"   loading={loading} />
        </div>

        {/* TABLE */}
        <div className="sc">
          <div className="sc-head">
            <div className="sc-title">All Shows</div>
            <AdminFilterBar filters={[
              {
                type: 'search', id: 'q',
                placeholder: 'Search movie or theatre…',
                value: search, onChange: handleSearchChange,
              },
              {
                type: 'select', id: 'theatre',
                value: filterTheatre, onChange: handleTheatreChange,
                options: [
                  { label: 'All Theatres', value: '' },
                  ...uniqueTheatres.map(t => ({ label: t.theatreName, value: String(t.theatreId) })),
                ],
              },
              {
                type: 'select', id: 'date',
                value: filterDate, onChange: handleDateChange,
                options: [
                  { label: 'All Dates', value: '' },
                  ...uniqueDates.map(d => ({ label: d, value: d })),
                ],
              },
              {
                type: 'select', id: 'status',
                value: filterStatus, onChange: handleStatusChange,
                options: [
                  { label: 'All Status', value: '' },
                  { label: 'Scheduled',  value: 'SCHEDULED' },
                  { label: 'Completed',  value: 'COMPLETED' },
                  { label: 'Cancelled',  value: 'CANCELLED' },
                ],
              },
            ]} />
          </div>

          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>ID</th><th>Movie</th><th>Theatre · Screen</th>
                  <th>Date</th><th>Time</th><th>Base Price</th>
                  <th>Status</th><th style={{ width: 120 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[50, 140, 160, 90, 80, 70, 80, 110].map((w, j) => (
                          <td key={j}><div style={{ height: 12, background: '#e8e3dc', borderRadius: 4, width: w }} /></td>
                        ))}
                      </tr>
                    ))
                  : displayedShows.length === 0
                  ? (
                      <tr><td colSpan={8}>
                        <div className="empty">
                          <i className="bi bi-collection-play"></i>
                          <p>No shows found.</p>
                        </div>
                      </td></tr>
                    )
                  : displayedShows.map(show => (
                      <tr key={show.showId}>
                        <td><code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>#{show.showId}</code></td>
                        <td><strong>{show.movieName}</strong></td>
                        <td>
                          <div style={{ fontSize: '.82rem' }}>{show.theatreName}</div>
                          <div style={{ fontSize: '.72rem', color: 'var(--muted)' }}>{show.screenName} · {show.cityName}</div>
                        </td>
                        <td><span style={{ fontFamily: "'DM Mono',monospace", fontSize: '.78rem' }}>{show.showDate}</span></td>
                        <td style={{ fontSize: '.78rem', fontFamily: "'DM Mono',monospace" }}>{fmtTime(show.startTime)} – {fmtTime(show.endTime)}</td>
                        <td><strong>{fmtRupee(show.basePrice)}</strong></td>
                        <td><AdminStatusBadge status={show.status} /></td>
                        <td>
                          <div className="act-btns">
                            <button className="act act-view" title="View" onClick={() => openView(show)}>
                              <i className="bi bi-eye"></i>
                            </button>
                            {show.status === 'SCHEDULED' && (
                              <button className="act act-edit" title="Edit" onClick={() => openEdit(show)}>
                                <i className="bi bi-pencil"></i>
                              </button>
                            )}
                            {statusActions(show).map(a => (
                              <button
                                key={a.status}
                                className="act act-del"
                                title={a.label}
                                onClick={() => openStatusChange(show, a.status)}
                                style={a.status === 'SCHEDULED'
                                  ? { background: 'rgba(40,167,69,.1)', color: 'var(--green)' }
                                  : {}}
                              >
                                <i className={`bi ${a.icon}`}></i>
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          <AdminPagination
            total={totalElements}
            perPage={PER_PAGE}
            page={currentPage + 1}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      {/* ADD MODAL */}
      <AdminFormModal
        show={addModal} onClose={() => setAddModal(false)}
        title="Add Show" size="lg"
        onSubmit={handleAdd} submitLabel="Create Shows" saving={saving}
      >
        <ShowForm
          values={addForm} onChange={handleAddChange} errors={formErrors}
          movies={movies} theatres={theatres} fetchScreens={stableFetchScreens}
          seatPricingRequired
        />
      </AdminFormModal>

      {/* EDIT MODAL */}
      <AdminFormModal
        show={editModal} onClose={() => setEditModal(false)}
        title="Edit Show" size="lg"
        onSubmit={handleEdit} submitLabel="Update Show" saving={saving}
      >
        <ShowForm
          values={editForm} onChange={handleEditChange} errors={formErrors}
          movies={movies} theatres={theatres} fetchScreens={stableFetchScreens}
          isEdit editShowObj={editTarget}
        />
      </AdminFormModal>

      {/* VIEW MODAL */}
      <AdminViewModal show={viewModal} onClose={() => setViewModal(false)} title="Show Details" size="md" fields={viewFields} />

      {/* CANCEL MODAL */}
      <ShowCancelModal
        show={cancelTarget} newStatus={cancelStatus}
        open={cancelModal} onClose={() => setCancelModal(false)}
        onConfirm={handleStatusChange} loading={cancelling}
      />

      <AdminToast toast={toast} onDone={() => setToast(null)} />
    </AdminLayout>
  )
}