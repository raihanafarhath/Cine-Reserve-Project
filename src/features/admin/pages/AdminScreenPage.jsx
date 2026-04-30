import { useState, useMemo } from 'react'

import AdminLayout       from '../components/AdminLayout'
import AdminBreadcrumb   from '../components/AdminBreadcrumb'
import AdminStatCard     from '../components/AdminStatCard'
import AdminFilterBar    from '../components/AdminFilterBar'
import AdminPagination   from '../components/AdminPagination'
import AdminFormModal    from '../components/AdminFormModal'
import AdminViewModal    from '../components/AdminViewModal'
import AdminConfirmModal from '../components/AdminConfirmModal'
import AdminStatusBadge  from '../components/AdminStatusBadge'
import AdminToast        from '../components/AdminToast'
import ScreenForm        from '../components/ScreenForm'
import { useScreenAdmin } from '../hooks/useScreenAdmin'

const PER_PAGE = 10

const EMPTY_FORM = {
  screenName: '', totalSeats: '', theatreId: '',
  theatreName: '', seatsPerRow: 10,
}

/* ── frontend validation ── */
function validate(values, isEdit) {
  const errs = {}

  // Theatre (required on add only)
  if (!isEdit && (!values.theatreId || values.theatreId === '')) {
    errs.theatreId = 'Please select a theatre.'
  }

  // Screen Name (required, max 50)
  if (!values.screenName?.trim()) {
    errs.screenName = 'Screen name is required.'
  } else if (values.screenName.trim().length > 50) {
    errs.screenName = 'Screen name must not exceed 50 characters.'
  }

  // Total Seats (required, integer, 1–500)
  if (values.totalSeats === '' || values.totalSeats === null || values.totalSeats === undefined) {
    errs.totalSeats = 'Total seats is required.'
  } else {
    const seats = Number(values.totalSeats)
    if (!Number.isInteger(seats) || isNaN(seats)) {
      errs.totalSeats = 'Total seats must be a whole number.'
    } else if (seats < 1) {
      errs.totalSeats = 'Total seats must be at least 1.'
    } else if (seats > 500) {
      errs.totalSeats = 'Total seats must not exceed 500.'
    }
  }

  // Seats Per Row (required on add only, integer, 5–30)
  if (!isEdit) {
    if (values.seatsPerRow === '' || values.seatsPerRow === null || values.seatsPerRow === undefined) {
      errs.seatsPerRow = 'Seats per row is required.'
    } else {
      const spr = Number(values.seatsPerRow)
      if (!Number.isInteger(spr) || isNaN(spr)) {
        errs.seatsPerRow = 'Seats per row must be a whole number.'
      } else if (spr < 5) {
        errs.seatsPerRow = 'Seats per row must be at least 5.'
      } else if (spr > 30) {
        errs.seatsPerRow = 'Seats per row must not exceed 30.'
      }
    }
  }

  return errs
}

export default function AdminScreenPage() {
  const {
    screens, theatres, cities, stats, loading, error, saving,
    createScreen, updateScreen, toggleScreen,
  } = useScreenAdmin()

  /* ── filter state ── */
  const [search,        setSearch]        = useState('')
  const [filterTheatre, setFilterTheatre] = useState('')
  const [filterStatus,  setFilterStatus]  = useState('')
  const [page,          setPage]          = useState(1)

  /* ── modal state ── */
  const [addModal,     setAddModal]     = useState(false)
  const [editModal,    setEditModal]    = useState(false)
  const [viewModal,    setViewModal]    = useState(false)
  const [confirmModal, setConfirmModal] = useState(false)

  /* ── targets ── */
  const [formValues,   setFormValues]   = useState(EMPTY_FORM)
  const [formErrors,   setFormErrors]   = useState({})
  const [editTarget,   setEditTarget]   = useState(null)
  const [viewTarget,   setViewTarget]   = useState(null)
  const [toggleTarget, setToggleTarget] = useState(null)
  const [toggling,     setToggling]     = useState(false)

  /* ── toast ── */
  const [toast, setToast] = useState(null)
  const showToast = (message, type = 'success') => setToast({ message, type })

  /* ── unique theatre options for filter ── */
  const uniqueTheatres = useMemo(() =>
    [...new Map(screens.map(s => [s.theatreId, { theatreId: s.theatreId, theatreName: s.theatreName }])).values()]
      .sort((a, b) => a.theatreName.localeCompare(b.theatreName))
  , [screens])

  /* ── filtered + paginated ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return screens.filter(s => {
      const matchQ       = !q || s.screenName?.toLowerCase().includes(q)
                              || s.theatreName?.toLowerCase().includes(q)
                              || s.cityName?.toLowerCase().includes(q)
      const matchTheatre = !filterTheatre || String(s.theatreId) === filterTheatre
      const matchStatus  = !filterStatus
        || (filterStatus === 'ACTIVE'   && !s.isDeleted)
        || (filterStatus === 'INACTIVE' && s.isDeleted)
      return matchQ && matchTheatre && matchStatus
    })
  }, [screens, search, filterTheatre, filterStatus])

  const paginated = useMemo(() =>
    filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  , [filtered, page])

  function resetPage(fn) { return v => { fn(v); setPage(1) } }

  /* ── form helpers ── */
  function handleFormChange(field, value) {
    setFormValues(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: '' }))
  }

  /* ── open add ── */
  function openAdd() {
    setFormValues(EMPTY_FORM)
    setFormErrors({})
    setEditTarget(null)
    setAddModal(true)
  }

  /* ── open edit ── */
  function openEdit(screen) {
    setFormValues({
      screenName:  screen.screenName  || '',
      totalSeats:  screen.totalSeats  || '',
      theatreId:   screen.theatreId   || '',
      theatreName: screen.theatreName || '',
      seatsPerRow: 10, // not editable, just keeping shape consistent
    })
    setFormErrors({})
    setEditTarget(screen)
    setEditModal(true)
  }

  /* ── open view ── */
  function openView(screen) {
    setViewTarget(screen)
    setViewModal(true)
  }

  /* ── open toggle confirm ── */
  function openToggle(screen) {
    setToggleTarget(screen)
    setConfirmModal(true)
  }

  /* ── submit add ── */
  async function handleAdd() {
    const errs = validate(formValues, false)
    if (Object.keys(errs).length) { setFormErrors(errs); return }

    const result = await createScreen(formValues.theatreId, {
      screenName:  formValues.screenName.trim(),
      totalSeats:  parseInt(formValues.totalSeats),
      seatsPerRow: parseInt(formValues.seatsPerRow),
    })

    if (result.ok) {
      setAddModal(false)
      showToast('Screen added successfully!')
      setPage(1)
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── submit edit ── */
  async function handleEdit() {
    const errs = validate(formValues, true)
    if (Object.keys(errs).length) { setFormErrors(errs); return }

    const result = await updateScreen(editTarget.screenId, {
      screenName: formValues.screenName.trim(),
      totalSeats: parseInt(formValues.totalSeats),
    })

    if (result.ok) {
      setEditModal(false)
      showToast('Screen updated successfully!')
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── confirm toggle ── */
  async function handleConfirmToggle() {
    if (!toggleTarget) return
    setToggling(true)
    const result = await toggleScreen(toggleTarget.screenId, toggleTarget.isDeleted)
    setToggling(false)
    setConfirmModal(false)
    if (result.ok) {
      showToast(
        result.nowActive ? 'Screen activated.' : 'Screen deactivated.',
        result.nowActive ? 'success' : 'info'
      )
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── view fields ── */
  const viewFields = viewTarget ? [
    { label: 'Screen ID',   value: `#${viewTarget.screenId}` },
    { label: 'Status',      value: <AdminStatusBadge status={viewTarget.isDeleted ? 'INACTIVE' : 'ACTIVE'} /> },
    { label: 'Screen Name', value: viewTarget.screenName },
    { label: 'Total Seats', value: viewTarget.totalSeats },
    { label: 'Theatre',     value: viewTarget.theatreName },
    { label: 'City',        value: viewTarget.cityName || '—' },
    { label: 'State',       value: viewTarget.state    || '—' },
  ] : []

  /* ── inactive count derived ── */
  const inactiveCount = stats ? stats.totalScreens - stats.activeScreens : null

  return (
    <AdminLayout>
      <AdminBreadcrumb crumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Screen Management' },
      ]} />

      <div className="adm-content">

        {/* Page header */}
        <div className="pg-header">
          <div className="pg-title">Screen Management</div>
          <div className="pg-actions">
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="bi bi-plus-lg"></i> Add Screen
            </button>
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div style={{
            background: '#fff0f0', border: '1px solid var(--red)',
            borderRadius: 8, color: 'var(--red)',
            padding: '10px 16px', marginBottom: 20, fontSize: '.85rem',
          }}>
            <i className="bi bi-exclamation-triangle-fill"></i> {error}
          </div>
        )}

        {/* ── STAT CARDS ── */}
        <div className="stats" style={{ gridTemplateColumns: 'repeat(3,1fr)' }}>
          <AdminStatCard
            icon="bi-display"
            label="Total Screens"
            value={stats?.totalScreens}
            sub="Across all theatres"
            loading={loading}
          />
          <AdminStatCard
            icon="bi-check-circle-fill"
            label="Active Screens"
            value={stats?.activeScreens}
            sub="Currently operational"
            loading={loading}
          />
          <AdminStatCard
            icon="bi-slash-circle"
            label="Inactive Screens"
            value={inactiveCount}
            sub="Deactivated"
            loading={loading}
          />
        </div>

        {/* ── TABLE ── */}
        <div className="sc">
          <div className="sc-head">
            <div className="sc-title">All Screens</div>
            <AdminFilterBar filters={[
              {
                type: 'search', id: 'q',
                placeholder: 'Search screen or theatre…',
                value: search, onChange: resetPage(setSearch),
              },
              {
                type: 'select', id: 'theatre',
                value: filterTheatre, onChange: resetPage(setFilterTheatre),
                options: [
                  { label: 'All Theatres', value: '' },
                  ...uniqueTheatres.map(t => ({
                    label: t.theatreName,
                    value: String(t.theatreId),
                  })),
                ],
              },
              {
                type: 'select', id: 'status',
                value: filterStatus, onChange: resetPage(setFilterStatus),
                options: [
                  { label: 'All Status', value: '' },
                  { label: 'Active',     value: 'ACTIVE' },
                  { label: 'Inactive',   value: 'INACTIVE' },
                ],
              },
            ]} />
          </div>

          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Screen Name</th>
                  <th>Total Seats</th>
                  <th>Theatre</th>
                  <th>City</th>
                  <th>State</th>
                  <th>Status</th>
                  <th style={{ width: 100 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[50, 110, 80, 140, 90, 90, 80, 90].map((w, j) => (
                          <td key={j}>
                            <div style={{ height: 12, background: '#e8e3dc', borderRadius: 4, width: w }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : paginated.length === 0
                  ? (
                      <tr>
                        <td colSpan={8}>
                          <div className="empty">
                            <i className="bi bi-display"></i>
                            <p>No screens found.</p>
                          </div>
                        </td>
                      </tr>
                    )
                  : paginated.map(screen => (
                      <tr key={screen.screenId}>
                        <td>
                          <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
                            #{screen.screenId}
                          </code>
                        </td>
                        <td><strong>{screen.screenName}</strong></td>
                        <td>
                          <span style={{ fontFamily: "'DM Mono',monospace", fontWeight: 600 }}>
                            {screen.totalSeats}
                          </span>
                          <span style={{ color: 'var(--muted)', fontSize: '.74rem', marginLeft: 3 }}>seats</span>
                        </td>
                        <td>{screen.theatreName}</td>
                        <td style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{screen.cityName || '—'}</td>
                        <td style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{screen.state    || '—'}</td>
                        <td>
                          <AdminStatusBadge status={screen.isDeleted ? 'INACTIVE' : 'ACTIVE'} />
                        </td>
                        <td>
                          <div className="act-btns">
                            <button className="act act-view" title="View" onClick={() => openView(screen)}>
                              <i className="bi bi-eye"></i>
                            </button>
                            <button className="act act-edit" title="Edit" onClick={() => openEdit(screen)}>
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="act act-del"
                              title={screen.isDeleted ? 'Activate' : 'Deactivate'}
                              onClick={() => openToggle(screen)}
                            >
                              <i className={`bi ${screen.isDeleted ? 'bi-check-circle' : 'bi-slash-circle'}`}></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          <AdminPagination
            total={filtered.length}
            perPage={PER_PAGE}
            page={page}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* ── ADD MODAL ── */}
      <AdminFormModal
        show={addModal}
        onClose={() => setAddModal(false)}
        title="Add Screen"
        size="md"
        onSubmit={handleAdd}
        submitLabel="Add Screen"
        saving={saving}
      >
        <ScreenForm
          values={formValues}
          onChange={handleFormChange}
          errors={formErrors}
          theatres={theatres}
          cities={cities}
        />
      </AdminFormModal>

      {/* ── EDIT MODAL ── */}
      <AdminFormModal
        show={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Screen"
        size="md"
        onSubmit={handleEdit}
        submitLabel="Update Screen"
        saving={saving}
      >
        <ScreenForm
          values={formValues}
          onChange={handleFormChange}
          errors={formErrors}
          theatres={theatres}
          cities={cities}
          isEdit
        />
      </AdminFormModal>

      {/* ── VIEW MODAL ── */}
      <AdminViewModal
        show={viewModal}
        onClose={() => setViewModal(false)}
        title="Screen Details"
        size="sm"
        fields={viewFields}
      />

      {/* ── CONFIRM TOGGLE ── */}
      <AdminConfirmModal
        show={confirmModal}
        onClose={() => setConfirmModal(false)}
        onConfirm={handleConfirmToggle}
        title={toggleTarget?.isDeleted ? 'Activate Screen' : 'Deactivate Screen'}
        icon={toggleTarget?.isDeleted ? '✅' : '🚫'}
        message={
          toggleTarget
            ? toggleTarget.isDeleted
              ? `Activate "${toggleTarget.screenName}" in ${toggleTarget.theatreName}? It will become bookable again.`
              : `Deactivate "${toggleTarget.screenName}" in ${toggleTarget.theatreName}? No new shows can be scheduled.`
            : ''
        }
        confirmLabel={toggleTarget?.isDeleted ? 'Activate' : 'Deactivate'}
        danger={!toggleTarget?.isDeleted}
        loading={toggling}
      />

      <AdminToast toast={toast} onDone={() => setToast(null)} />
    </AdminLayout>
  )
}