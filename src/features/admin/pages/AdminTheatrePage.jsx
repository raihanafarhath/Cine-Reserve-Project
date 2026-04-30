import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import AdminLayout              from '../components/AdminLayout'
import AdminBreadcrumb          from '../components/AdminBreadcrumb'
import AdminStatCard            from '../components/AdminStatCard'
import AdminFilterBar           from '../components/AdminFilterBar'
import AdminPagination          from '../components/AdminPagination'
import AdminFormModal           from '../components/AdminFormModal'
import AdminViewModal           from '../components/AdminViewModal'
import AdminStatusBadge         from '../components/AdminStatusBadge'
import AdminToast               from '../components/AdminToast'
import TheatreForm              from '../components/TheatreForm'
import AdminTheatreStatusModal  from '../components/AdminTheatreStatusModal'
import { useTheatreAdmin }      from '../hooks/useTheatreAdmin'

const PER_PAGE = 10

const EMPTY_FORM = {
  theatreName: '', contactNumber: '', street: '',
  area: '', landmark: '', pincode: '',
  cityId: '', status: 'ACTIVE',
}

/* ── full address string ── */
function fmtAddress(t) {
  return [t.street, t.area, t.cityName, t.state, t.pincode]
    .filter(Boolean).join(', ')
}

export default function AdminTheatrePage() {
  const [searchParams] = useSearchParams()
  const {
    theatres, cities, stats, loading, error, saving,
    createTheatre, updateTheatre, changeStatus,
  } = useTheatreAdmin()

  /* ── filter state ── */
  const [search,       setSearch]       = useState(searchParams.get('q') || '')
  const [filterCity,   setFilterCity]   = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [page,         setPage]         = useState(1)

  /* ── modal state ── */
  const [addModal,    setAddModal]    = useState(false)
  const [editModal,   setEditModal]   = useState(false)
  const [viewModal,   setViewModal]   = useState(false)
  const [statusModal, setStatusModal] = useState(false)

  /* ── targets ── */
  const [formValues,     setFormValues]     = useState(EMPTY_FORM)
  const [formErrors,     setFormErrors]     = useState({})
  const [editTarget,     setEditTarget]     = useState(null)
  const [viewTarget,     setViewTarget]     = useState(null)
  const [statusTarget,   setStatusTarget]   = useState(null)
  const [changingStatus, setChangingStatus] = useState(false)

  /* ── toast ── */
  const [toast, setToast] = useState(null)
  const showToast = (message, type = 'success') => setToast({ message, type })

  /* ── unique cities for filter ── */
  const uniqueCities = useMemo(() =>
    [...new Map(theatres.map(t => [t.cityId, { cityId: t.cityId, cityName: t.cityName }])).values()]
      .sort((a, b) => a.cityName.localeCompare(b.cityName))
  , [theatres])

  /* ── filtered + paginated ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return theatres.filter(t => {
      const matchQ      = !q || t.theatreName?.toLowerCase().includes(q)
                             || t.cityName?.toLowerCase().includes(q)
                             || t.state?.toLowerCase().includes(q)
      const matchCity   = !filterCity   || String(t.cityId) === filterCity
      const matchStatus = !filterStatus || t.status === filterStatus
      return matchQ && matchCity && matchStatus
    })
  }, [theatres, search, filterCity, filterStatus])

  const paginated = useMemo(() =>
    filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  , [filtered, page])

  function resetPage(fn) { return v => { fn(v); setPage(1) } }

  /* ── form helpers ── */
  function handleFormChange(field, value) {
    setFormValues(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: '' }))
  }

  /* ── full frontend validation ── */
  function validate() {
    const e = {}
    const v = formValues

    // Theatre name (required, max 100)
    if (!v.theatreName?.trim()) {
  e.theatreName = 'Theatre name is required.'
} else if (!/^[A-Za-z\s]+$/.test(v.theatreName.trim())) {
  e.theatreName = 'Theatre name must contain only alphabets.'
} else if (v.theatreName.trim().length > 100) {
  e.theatreName = 'Theatre name must not exceed 100 characters.'
}

    // Contact number (required, 10–15 digits)
    if (!v.contactNumber?.trim())
      e.contactNumber = 'Contact number is required.'
    else if (!/^[0-9]{10,15}$/.test(v.contactNumber.trim()))
      e.contactNumber = 'Enter a valid contact number (10–15 digits, numbers only).'

    // Street (required, max 100)
    if (!v.street?.trim())
      e.street = 'Street is required.'
    else if (v.street.trim().length > 100)
      e.street = 'Street must not exceed 100 characters.'

    // Area (required, max 100)
    if (!v.area?.trim())
      e.area = 'Area is required.'
    else if (v.area.trim().length > 100)
      e.area = 'Area must not exceed 100 characters.'

    // Landmark (OPTIONAL — only validate max length if provided)
    if (v.landmark?.trim().length > 100)
      e.landmark = 'Landmark must not exceed 100 characters.'

    // Pincode (required, exactly 6 digits)
    if (!v.pincode?.trim())
      e.pincode = 'Pincode is required.'
    else if (!/^[0-9]{6}$/.test(v.pincode.trim()))
      e.pincode = 'Pincode must be exactly 6 digits.'

    // City (required)
    if (!v.cityId || v.cityId === '')
      e.cityId = 'Please select a city.'

    // Status (required)
    if (!v.status)
      e.status = 'Status is required.'

    return e
  }

  /* ── build API payload ── */
  function buildPayload() {
    const cityIdNum = Number(formValues.cityId)
    return {
      theatreName:   formValues.theatreName.trim(),
      contactNumber: formValues.contactNumber.trim(),
      street:        formValues.street.trim(),
      area:          formValues.area.trim(),
      landmark:      formValues.landmark?.trim() || null,
      pincode:       formValues.pincode.trim(),
      cityId:        isNaN(cityIdNum) ? null : cityIdNum,
    }
  }

  /* ── open modals ── */
  function openAdd() {
    setFormValues(EMPTY_FORM)
    setFormErrors({})
    setEditTarget(null)
    setAddModal(true)
  }

  function openEdit(theatre) {
    setFormValues({
      theatreName:   theatre.theatreName   || '',
      contactNumber: theatre.contactNumber || '',
      street:        theatre.street        || '',
      area:          theatre.area          || '',
      landmark:      theatre.landmark      || '',
      pincode:       theatre.pincode       || '',
      cityId:        theatre.cityId        || '',
      status:        theatre.status        || 'ACTIVE',
    })
    setFormErrors({})
    setEditTarget(theatre)
    setEditModal(true)
  }

  function openView(theatre) {
    setViewTarget(theatre)
    setViewModal(true)
  }

  function openStatusChange(theatre) {
    setStatusTarget(theatre)
    setStatusModal(true)
  }

  /* ── submit add ── */
  async function handleAdd() {
    const errs = validate()
    if (Object.keys(errs).length) { setFormErrors(errs); return }

    const payload = { ...buildPayload(), status: formValues.status }
    const result = await createTheatre(payload)
    if (result.ok) {
      setAddModal(false)
      showToast('Theatre added successfully!')
      setPage(1)
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── submit edit ── */
  async function handleEdit() {
    const errs = validate()
    if (Object.keys(errs).length) { setFormErrors(errs); return }

    const result = await updateTheatre(editTarget.theatreId, buildPayload())
    if (!result.ok) {
      showToast(result.message, 'error')
      return
    }

    if (formValues.status !== editTarget.status) {
      const statusResult = await changeStatus(editTarget.theatreId, formValues.status)
      if (!statusResult.ok) {
        showToast(statusResult.message, 'error')
        return
      }
    }

    setEditModal(false)
    showToast('Theatre updated successfully!')
  }

  /* ── confirm status change (from the status modal) ── */
  async function handleStatusChange(newStatus) {
    if (!statusTarget) return
    setChangingStatus(true)
    const result = await changeStatus(statusTarget.theatreId, newStatus)
    setChangingStatus(false)
    setStatusModal(false)
    if (result.ok) {
      showToast(
        `Theatre marked ${result.newStatus}.`,
        result.newStatus === 'ACTIVE' ? 'success'
          : result.newStatus === 'CLOSED' ? 'error' : 'info'
      )
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── view fields ── */
  const viewFields = viewTarget ? [
    { label: 'Theatre ID',   value: `#${viewTarget.theatreId}` },
    { label: 'Status',       value: <AdminStatusBadge status={viewTarget.status} /> },
    { label: 'Theatre Name', value: viewTarget.theatreName },
    { label: 'Contact',      value: viewTarget.contactNumber || '—' },
    { label: 'City',         value: viewTarget.cityName },
    { label: 'State',        value: viewTarget.state },
    { label: 'Street',       value: viewTarget.street   || '—' },
    { label: 'Area',         value: viewTarget.area     || '—' },
    { label: 'Pincode',      value: viewTarget.pincode  || '—' },
    { label: 'Landmark',     value: viewTarget.landmark || '—' },
    { label: 'Full Address', value: fmtAddress(viewTarget), full: true },
  ] : []

  /* ── status action icon ── */
  function statusIcon(status) {
    if (status === 'ACTIVE') return 'bi-slash-circle'
    if (status === 'CLOSED') return 'bi-lock-fill'
    return 'bi-check-circle'
  }

  /* ── render ── */
  return (
    <AdminLayout>
      <AdminBreadcrumb crumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Theatre Management' },
      ]} />

      <div className="adm-content">

        {/* Page header */}
        <div className="pg-header">
          <div className="pg-title">Theatre Management</div>
          <div className="pg-actions">
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="bi bi-plus-lg"></i> Add Theatre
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
        <div className="stats" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
          <AdminStatCard icon="bi-check-circle-fill" label="Active"   value={stats?.active}   sub="Currently open"     loading={loading} />
          <AdminStatCard icon="bi-slash-circle"      label="Inactive" value={stats?.inactive} sub="Temporarily closed" loading={loading} />
          <AdminStatCard icon="bi-lock-fill"         label="Closed"   value={stats?.closed}   sub="Permanently closed" loading={loading} />
          <AdminStatCard icon="bi-building"          label="Total"    value={stats?.total}    sub="All theatres"       loading={loading} />
        </div>

        {/* ── TABLE SECTION ── */}
        <div className="sc">
          <div className="sc-head">
            <div className="sc-title">All Theatres</div>
            <AdminFilterBar filters={[
              {
                type: 'search', id: 'q',
                placeholder: 'Search name, city or state…',
                value: search, onChange: resetPage(setSearch),
              },
              {
                type: 'select', id: 'city',
                value: filterCity, onChange: resetPage(setFilterCity),
                options: [
                  { label: 'All Cities', value: '' },
                  ...uniqueCities.map(c => ({ label: c.cityName, value: String(c.cityId) })),
                ],
              },
              {
                type: 'select', id: 'status',
                value: filterStatus, onChange: resetPage(setFilterStatus),
                options: [
                  { label: 'All Status', value: '' },
                  { label: 'Active',     value: 'ACTIVE' },
                  { label: 'Inactive',   value: 'INACTIVE' },
                  { label: 'Closed',     value: 'CLOSED' },
                ],
              },
            ]} />
          </div>

          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Theatre Name</th>
                  <th>Contact</th>
                  <th>City</th>
                  <th>State</th>
                  <th>Pincode</th>
                  <th>Status</th>
                  <th style={{ width: 100 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[50, 160, 100, 90, 100, 70, 80, 90].map((w, j) => (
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
                            <i className="bi bi-building"></i>
                            <p>No theatres found.</p>
                          </div>
                        </td>
                      </tr>
                    )
                  : paginated.map(theatre => (
                      <tr key={theatre.theatreId}>
                        <td>
                          <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
                            #{theatre.theatreId}
                          </code>
                        </td>
                        <td><strong>{theatre.theatreName}</strong></td>
                        <td style={{ color: 'var(--muted)', fontSize: '.8rem' }}>
                          {theatre.contactNumber || '—'}
                        </td>
                        <td>{theatre.cityName}</td>
                        <td style={{ color: 'var(--muted)', fontSize: '.8rem' }}>{theatre.state}</td>
                        <td>
                          <span style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
                            {theatre.pincode || '—'}
                          </span>
                        </td>
                        <td><AdminStatusBadge status={theatre.status} /></td>
                        <td>
                          <div className="act-btns">
                            <button className="act act-view" title="View"
                              onClick={() => openView(theatre)}>
                              <i className="bi bi-eye"></i>
                            </button>
                            <button className="act act-edit" title="Edit"
                              onClick={() => openEdit(theatre)}>
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="act act-del"
                              title="Change Status"
                              onClick={() => openStatusChange(theatre)}
                              disabled={theatre.status === 'CLOSED'}
                              style={theatre.status === 'CLOSED'
                                ? { opacity: .35, cursor: 'not-allowed' } : {}}
                            >
                              <i className={`bi ${statusIcon(theatre.status)}`}></i>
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
        title="Add Theatre"
        size="lg"
        onSubmit={handleAdd}
        submitLabel="Add Theatre"
        saving={saving}
      >
        <TheatreForm
          values={formValues}
          onChange={handleFormChange}
          errors={formErrors}
          cities={cities}
        />
      </AdminFormModal>

      {/* ── EDIT MODAL ── */}
      <AdminFormModal
        show={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Theatre"
        size="lg"
        onSubmit={handleEdit}
        submitLabel="Update Theatre"
        saving={saving}
      >
        <TheatreForm
          values={formValues}
          onChange={handleFormChange}
          errors={formErrors}
          cities={cities}
          isEdit
        />
      </AdminFormModal>

      {/* ── VIEW MODAL ── */}
      <AdminViewModal
        show={viewModal}
        onClose={() => setViewModal(false)}
        title="Theatre Details"
        size="md"
        fields={viewFields}
      />

      {/* ── STATUS CHANGE MODAL ── */}
      <AdminTheatreStatusModal
        show={statusModal}
        onClose={() => setStatusModal(false)}
        onConfirm={handleStatusChange}
        theatre={statusTarget}
        loading={changingStatus}
      />

      <AdminToast toast={toast} onDone={() => setToast(null)} />
    </AdminLayout>
  )
}