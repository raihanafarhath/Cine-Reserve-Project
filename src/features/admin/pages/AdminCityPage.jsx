import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import AdminLayout        from '../components/AdminLayout'
import AdminBreadcrumb    from '../components/AdminBreadcrumb'
import AdminStatCard      from '../components/AdminStatCard'
import AdminDataTable     from '../components/AdminDataTable'
import AdminFilterBar     from '../components/AdminFilterBar'
import AdminPagination    from '../components/AdminPagination'
import AdminFormModal     from '../components/AdminFormModal'
import AdminViewModal     from '../components/AdminViewModal'
import AdminConfirmModal  from '../components/AdminConfirmModal'
import AdminStatusBadge   from '../components/AdminStatusBadge'
import AdminToast         from '../components/AdminToast'
import CityForm           from '../components/CityForm'
import { useCityAdmin }   from '../hooks/useCityAdmin'

const PER_PAGE = 10

const EMPTY_FORM = { cityName: '', state: '' }

/* ── column definitions ── */
const COLUMNS = [
  {
    key: 'cityId',
    label: 'City ID',
    render: v => (
      <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
        #{v}
      </code>
    ),
  },
  { key: 'cityName', label: 'City Name', render: v => <strong>{v}</strong> },
  { key: 'state',    label: 'State' },
  {
    key: 'status',
    label: 'Status',
    render: v => <AdminStatusBadge status={v} />,
  },
]

export default function AdminCityPage() {
  console.log("STEP 1")
  const [searchParams] = useSearchParams()

  /* ── data hook ── */
  const {
    cities, stats, loading, error, saving,
    createCity, updateCity, toggleStatus,
  } = useCityAdmin()

  /* ── filter state ── */
  const [search,     setSearch]     = useState(searchParams.get('q') || '')
  const [filterState, setFilterState] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [page,       setPage]       = useState(1)

  /* ── modal state ── */
  const [addModal,     setAddModal]     = useState(false)
  const [editModal,    setEditModal]    = useState(false)
  const [viewModal,    setViewModal]    = useState(false)
  const [confirmModal, setConfirmModal] = useState(false)

  /* ── form state ── */
  const [formValues,  setFormValues]  = useState(EMPTY_FORM)
  const [formErrors,  setFormErrors]  = useState({})
  const [editTarget,  setEditTarget]  = useState(null)   // city being edited
  const [viewTarget,  setViewTarget]  = useState(null)   // city being viewed
  const [toggleTarget, setToggleTarget] = useState(null) // city being toggled
  const [toggling,    setToggling]    = useState(false)

  /* ── toast ── */
  const [toast, setToast] = useState(null)
  function showToast(message, type = 'success') {
    setToast({ message, type })
  }

  /* ── derived state filter & unique states ── */
  const uniqueStates = useMemo(() => {
    return [...new Set(cities.map(c => c.state))].sort()
  }, [cities])

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return cities.filter(c => {
      const matchSearch = !q || c.cityName.toLowerCase().includes(q) || c.state.toLowerCase().includes(q)
      const matchState  = !filterState || c.state === filterState
      const matchStatus = !filterStatus || c.status === filterStatus
      return matchSearch && matchState && matchStatus
    })
  }, [cities, search, filterState, filterStatus])

  const paginated = useMemo(() => {
    return filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  }, [filtered, page])

  /* ── filter change resets page ── */
  function handleSearch(v)       { setSearch(v);       setPage(1) }
  function handleFilterState(v)  { setFilterState(v);  setPage(1) }
  function handleFilterStatus(v) { setFilterStatus(v); setPage(1) }

  /* ── form helpers ── */
  function handleFormChange(field, value) {
    setFormValues(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: '' }))
  }

 function validateForm() {
  const errs = {}

  if (!formValues.cityName.trim()) {
    errs.cityName = 'City name is required.'
  } else if (formValues.cityName.trim().length < 2) {
    errs.cityName = 'City name must be at least 2 characters.'
  } else if (!/^[A-Za-z\s]+$/.test(formValues.cityName.trim())) {
    errs.cityName = 'City name must contain only alphabets.'
  }

  if (!formValues.state.trim()) {
    errs.state = 'State is required.'
  } else if (!/^[A-Za-z\s]+$/.test(formValues.state.trim())) {
    errs.state = 'State must contain only alphabets.'
  }

  return errs
}

  /* ── open add modal ── */
  function openAdd() {
    setFormValues(EMPTY_FORM)
    setFormErrors({})
    setEditTarget(null)
    setAddModal(true)
  }

  /* ── open edit modal ── */
  function openEdit(city) {
    setFormValues({ cityName: city.cityName, state: city.state })
    setFormErrors({})
    setEditTarget(city)
    setEditModal(true)
  }

  /* ── open view modal ── */
  function openView(city) {
    setViewTarget(city)
    setViewModal(true)
  }

  /* ── open toggle confirm ── */
  function openToggle(city) {
    setToggleTarget(city)
    setConfirmModal(true)
  }

  /* ── submit add ── */
  async function handleAdd() {
    const errs = validateForm()
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    const result = await createCity(formValues)
    if (result.ok) {
      setAddModal(false)
      showToast('City added successfully!')
      setPage(1)
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── submit edit ── */
  async function handleEdit() {
    const errs = validateForm()
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    const result = await updateCity(editTarget.cityId, formValues)
    if (result.ok) {
      setEditModal(false)
      showToast('City updated successfully!')
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── confirm toggle ── */
  async function handleConfirmToggle() {
    if (!toggleTarget) return
    setToggling(true)
    const result = await toggleStatus(toggleTarget.cityId, toggleTarget.status)
    setToggling(false)
    setConfirmModal(false)
    if (result.ok) {
      showToast(`City marked ${result.newStatus}.`, result.newStatus === 'ACTIVE' ? 'success' : 'info')
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── table actions ── */
  const TABLE_ACTIONS = [
    {
      icon: 'bi-eye',
      className: 'act-view',
      title: 'View details',
      onClick: openView,
    },
    {
      icon: 'bi-pencil',
      className: 'act-edit',
      title: 'Edit city',
      onClick: openEdit,
    },
    {
      icon: null, // dynamic
      className: 'act-del',
      title: 'Toggle status',
      onClick: openToggle,
      iconFn: row => row.status === 'ACTIVE' ? 'bi-slash-circle' : 'bi-check-circle',
    },
  ]

  // AdminDataTable actions need static icon; override render here:
  const resolvedActions = TABLE_ACTIONS.map(a => ({
    ...a,
    icon: a.icon || 'bi-slash-circle', // fallback; see custom render below
  }))

  return (
    <AdminLayout>
      <AdminBreadcrumb
        crumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'City Management' },
        ]}
      />

      <div className="adm-content">
        {/* Page header */}
        <div className="pg-header">
          <div className="pg-title">City Management</div>
          <div className="pg-actions">
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="bi bi-plus-lg"></i> Add City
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
            icon="bi-geo-alt-fill"
            label="Total Cities"
            value={stats?.total}
            sub="All cities"
            loading={loading}
          />
          <AdminStatCard
            icon="bi-check-circle-fill"
            label="Active Cities"
            value={stats?.active}
            sub="Currently active"
            loading={loading}
          />
          <AdminStatCard
            icon="bi-slash-circle"
            label="Inactive Cities"
            value={stats?.inactive}
            sub="Deactivated"
            loading={loading}
          />
        </div>

        {/* ── TABLE SECTION ── */}
        <div className="sc">
          <div className="sc-head">
            <div className="sc-title">All Cities</div>
            <AdminFilterBar
              filters={[
                {
                  type: 'search',
                  id: 'q',
                  placeholder: 'Search city or state…',
                  value: search,
                  onChange: handleSearch,
                },
                {
                  type: 'select',
                  id: 'state',
                  value: filterState,
                  onChange: handleFilterState,
                  options: [
                    { label: 'All States', value: '' },
                    ...uniqueStates.map(s => ({ label: s, value: s })),
                  ],
                },
                {
                  type: 'select',
                  id: 'status',
                  value: filterStatus,
                  onChange: handleFilterStatus,
                  options: [
                    { label: 'All Status', value: '' },
                    { label: 'Active',     value: 'ACTIVE' },
                    { label: 'Inactive',   value: 'INACTIVE' },
                  ],
                },
              ]}
            />
          </div>

          {/* Table with custom actions (dynamic icon) */}
          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>City ID</th>
                  <th>City Name</th>
                  <th>State</th>
                  <th>Status</th>
                  <th style={{ width: 100 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[70, 120, 140, 70, 80].map((w, j) => (
                          <td key={j}>
                            <div style={{ height: 12, background: '#e8e3dc', borderRadius: 4, width: w }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : paginated.length === 0
                  ? (
                      <tr>
                        <td colSpan={5}>
                          <div className="empty">
                            <i className="bi bi-geo-alt"></i>
                            <p>No cities found.</p>
                          </div>
                        </td>
                      </tr>
                    )
                  : paginated.map(city => (
                      <tr key={city.cityId}>
                        <td>
                          <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
                            #{city.cityId}
                          </code>
                        </td>
                        <td><strong>{city.cityName}</strong></td>
                        <td>{city.state}</td>
                        <td><AdminStatusBadge status={city.status} /></td>
                        <td>
                          <div className="act-btns">
                            <button
                              className="act act-view"
                              title="View"
                              onClick={() => openView(city)}
                            >
                              <i className="bi bi-eye"></i>
                            </button>
                            <button
                              className="act act-edit"
                              title="Edit"
                              onClick={() => openEdit(city)}
                            >
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="act act-del"
                              title={city.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                              onClick={() => openToggle(city)}
                            >
                              <i className={`bi ${city.status === 'ACTIVE' ? 'bi-slash-circle' : 'bi-check-circle'}`}></i>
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
        title="Add City"
        size="sm"
        onSubmit={handleAdd}
        submitLabel="Add City"
        saving={saving}
      >
        <CityForm
          values={formValues}
          onChange={handleFormChange}
          errors={formErrors}
        />
      </AdminFormModal>

      {/* ── EDIT MODAL ── */}
      <AdminFormModal
        show={editModal}
        onClose={() => setEditModal(false)}
        title="Edit City"
        size="sm"
        onSubmit={handleEdit}
        submitLabel="Update City"
        saving={saving}
      >
        <CityForm
          values={formValues}
          onChange={handleFormChange}
          errors={formErrors}
        />
      </AdminFormModal>

      {/* ── VIEW MODAL ── */}
      <AdminViewModal
        show={viewModal}
        onClose={() => setViewModal(false)}
        title="City Details"
        size="sm"
        fields={viewTarget ? [
          { label: 'City ID',   value: `#${viewTarget.cityId}` },
          { label: 'Status',    value: <AdminStatusBadge status={viewTarget.status} /> },
          { label: 'City Name', value: viewTarget.cityName },
          { label: 'State',     value: viewTarget.state },
        ] : []}
      />

      {/* ── CONFIRM TOGGLE STATUS ── */}
      <AdminConfirmModal
        show={confirmModal}
        onClose={() => setConfirmModal(false)}
        onConfirm={handleConfirmToggle}
        title="Change City Status"
        icon={toggleTarget?.status === 'ACTIVE' ? '🚫' : '✅'}
        message={
          toggleTarget
            ? `Mark "${toggleTarget.cityName}" as ${toggleTarget.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'}?`
            : ''
        }
        confirmLabel={toggleTarget?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        danger={toggleTarget?.status === 'ACTIVE'}
        loading={toggling}
      />

      {/* ── TOAST ── */}
      <AdminToast toast={toast} onDone={() => setToast(null)} />
    </AdminLayout>
  )
}