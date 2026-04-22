import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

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
import UserForm          from '../components/UserForm'
import { useUserAdmin }  from '../hooks/useUserAdmin'

const PER_PAGE = 10

const EMPTY_ADD = {
  fullName: '', email: '', password: '',
  phoneNumber: '', gender: '', roleId: 2,
  dateOfBirth: '',
}

const EMPTY_EDIT = {
  fullName: '', phoneNumber: '', gender: '',
  roleId: 2, dateOfBirth: '',
  // ✅ No status field here — status is managed only via the dedicated toggle button
}

/* ── helpers ── */
function fmtDate(val) {
  if (!val) return '—'
  return String(val).slice(0, 10)
}

function fmtDateTime(val) {
  if (!val) return '—'
  const d = new Date(val)
  return isNaN(d) ? '—' : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
}

function roleBadge(role) {
  if (!role) return null
  const isAdmin = role.toUpperCase() === 'ADMIN'
  return (
    <span className={`badge ${isAdmin ? 'badge-admin' : 'badge-customer'}`}>
      {role}
    </span>
  )
}

/* ── validation ── */
function validateAdd(v) {
  const e = {}

  if (!v.fullName?.trim())
    e.fullName = 'Full name is required.'
  else if (v.fullName.trim().length < 2)
    e.fullName = 'Full name must be at least 2 characters.'
  else if (v.fullName.trim().length > 100)
    e.fullName = 'Full name must not exceed 100 characters.'
  else if (!/^[a-zA-Z\s'.'-]+$/.test(v.fullName.trim()))
    e.fullName = 'Full name can only contain letters, spaces, and apostrophes.'

  if (!v.email?.trim())
    e.email = 'Email is required.'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()))
    e.email = 'Enter a valid email address.'

  if (!v.password?.trim())
    e.password = 'Password is required.'
  else if (v.password.trim().length < 8)
    e.password = 'Password must be at least 8 characters.'
  else if (v.password.length > 100)
    e.password = 'Password must not exceed 100 characters.'

  if (!v.phoneNumber?.trim())
    e.phoneNumber = 'Phone number is required.'
  else if (!/^[0-9]{10,15}$/.test(v.phoneNumber.trim()))
    e.phoneNumber = 'Enter a valid number — 10 to 15 digits, no spaces or symbols.'

  if (!v.roleId)
    e.roleId = 'Please select a role.'

  if (v.dateOfBirth) {
    const dob = new Date(v.dateOfBirth)
    const minAge = new Date()
    minAge.setFullYear(minAge.getFullYear() - 10)
    if (dob > minAge)
      e.dateOfBirth = 'User must be at least 10 years old.'
    const maxAge = new Date()
    maxAge.setFullYear(maxAge.getFullYear() - 100)
    if (dob < maxAge)
      e.dateOfBirth = 'Enter a valid date of birth.'
  }

  return e
}

function validateEdit(v) {
  const e = {}

  if (!v.fullName?.trim())
    e.fullName = 'Full name is required.'
  else if (v.fullName.trim().length < 2)
    e.fullName = 'Full name must be at least 2 characters.'
  else if (v.fullName.trim().length > 100)
    e.fullName = 'Full name must not exceed 100 characters.'
  else if (!/^[a-zA-Z\s'.'-]+$/.test(v.fullName.trim()))
    e.fullName = 'Full name can only contain letters, spaces, and apostrophes.'

  if (v.phoneNumber?.trim()) {
    if (!/^[0-9]{10,15}$/.test(v.phoneNumber.trim()))
      e.phoneNumber = 'Enter a valid number — 10 to 15 digits, no spaces or symbols.'
  }

  if (!v.roleId)
    e.roleId = 'Please select a role.'

  if (v.dateOfBirth) {
    const dob = new Date(v.dateOfBirth)
    const minAge = new Date()
    minAge.setFullYear(minAge.getFullYear() - 10)
    if (dob > minAge)
      e.dateOfBirth = 'User must be at least 10 years old.'
    const maxAge = new Date()
    maxAge.setFullYear(maxAge.getFullYear() - 100)
    if (dob < maxAge)
      e.dateOfBirth = 'Enter a valid date of birth.'
  }

  return e
}

export default function AdminUserPage() {
  const [searchParams] = useSearchParams()
  const {
    users, stats, loading, error, saving,
    createUser, updateUser, toggleStatus,
  } = useUserAdmin()

  /* ── filter state ── */
  const [search,        setSearch]       = useState(searchParams.get('q') || '')
  const [filterRole,    setFilterRole]   = useState('')
  const [filterStatus,  setFilterStatus] = useState('')
  const [page,          setPage]         = useState(1)

  /* ── modal state ── */
  const [addModal,     setAddModal]     = useState(false)
  const [editModal,    setEditModal]    = useState(false)
  const [viewModal,    setViewModal]    = useState(false)
  const [confirmModal, setConfirmModal] = useState(false)

  /* ── targets ── */
  const [addForm,      setAddForm]      = useState(EMPTY_ADD)
  const [editForm,     setEditForm]     = useState(EMPTY_EDIT)
  const [formErrors,   setFormErrors]   = useState({})
  const [editTarget,   setEditTarget]   = useState(null)
  const [viewTarget,   setViewTarget]   = useState(null)
  const [toggleTarget, setToggleTarget] = useState(null)
  const [toggling,     setToggling]     = useState(false)

  /* ── toast ── */
  const [toast, setToast] = useState(null)
  const showToast = (message, type = 'success') => setToast({ message, type })

  /* ── filtered + paginated ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return users.filter(u => {
      const matchQ  = !q || u.fullName?.toLowerCase().includes(q)
                         || u.email?.toLowerCase().includes(q)
                         || u.phoneNumber?.includes(q)
      const matchR  = !filterRole   || u.role?.toUpperCase() === filterRole
      const matchS  = !filterStatus || String(u.status)       === filterStatus
      return matchQ && matchR && matchS
    })
  }, [users, search, filterRole, filterStatus])

  const paginated = useMemo(() =>
    filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  , [filtered, page])

  function resetPage(fn) { return v => { fn(v); setPage(1) } }

  /* ── form helpers ── */
  function handleAddChange(field, value) {
    setAddForm(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: '' }))
  }
  function handleEditChange(field, value) {
    setEditForm(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: '' }))
  }

  /* ── open add ── */
  function openAdd() {
    setAddForm(EMPTY_ADD)
    setFormErrors({})
    setAddModal(true)
  }

  /* ── open edit ── */
  function openEdit(user) {
    setEditForm({
      fullName:    user.fullName    || '',
      phoneNumber: user.phoneNumber || '',
      gender:      user.gender      || '',
      roleId:      user.roleId      || 2,
      dateOfBirth: fmtDate(user.dateOfBirth) === '—' ? '' : fmtDate(user.dateOfBirth),
      // ✅ No status — status is managed via the dedicated block/activate button only
    })
    setFormErrors({})
    setEditTarget(user)
    setEditModal(true)
  }

  /* ── open view ── */
  function openView(user) {
    setViewTarget(user)
    setViewModal(true)
  }

  /* ── open toggle confirm ── */
  // ✅ Always get the freshest version of the user from the users array
  function openToggle(user) {
    const fresh = users.find(u => u.userId === user.userId) || user
    setToggleTarget(fresh)
    setConfirmModal(true)
  }

  /* ── submit add ── */
  async function handleAdd() {
    const errs = validateAdd(addForm)
    if (Object.keys(errs).length) { setFormErrors(errs); return }

    const payload = {
      fullName:    addForm.fullName.trim(),
      email:       addForm.email.trim().toLowerCase(),
      password:    addForm.password,
      phoneNumber: addForm.phoneNumber.trim(),
      gender:      addForm.gender || null,
      roleId:      Number(addForm.roleId),
      dateOfBirth: addForm.dateOfBirth || null,
    }

    const result = await createUser(payload)
    if (result.ok) {
      setAddModal(false)
      showToast('User created successfully!')
      setPage(1)
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── submit edit ── */
  async function handleEdit() {
    const errs = validateEdit(editForm)
    if (Object.keys(errs).length) { setFormErrors(errs); return }

    // ✅ No status in payload — backend AdminUserUpdateRequestDTO has no status field
    const payload = {
      fullName:    editForm.fullName.trim(),
      phoneNumber: editForm.phoneNumber?.trim() || null,
      gender:      editForm.gender || null,
      roleId:      Number(editForm.roleId),
      dateOfBirth: editForm.dateOfBirth || null,
    }

    const result = await updateUser(editTarget.userId, payload)
    if (result.ok) {
      setEditModal(false)
      showToast('User updated successfully!')
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── confirm toggle ── */
  async function handleConfirmToggle() {
    if (!toggleTarget) return
    setToggling(true)
    // ✅ Re-fetch freshest status from users array right before the API call
    const fresh = users.find(u => u.userId === toggleTarget.userId) || toggleTarget
    const result = await toggleStatus(fresh.userId, String(fresh.status))
    setToggling(false)
    setConfirmModal(false)
    if (result.ok) {
      showToast(
        `User ${result.newStatus === 'ACTIVE' ? 'activated' : 'blocked'} successfully.`,
        result.newStatus === 'ACTIVE' ? 'success' : 'info'
      )
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── view fields ── */
  const viewFields = viewTarget ? [
    { label: 'User ID',       value: `#${viewTarget.userId}` },
    { label: 'Status',        value: <AdminStatusBadge status={String(viewTarget.status)} /> },
    { label: 'Full Name',     value: viewTarget.fullName },
    { label: 'Role',          value: roleBadge(viewTarget.role) },
    { label: 'Email',         value: viewTarget.email,              full: true },
    { label: 'Phone',         value: viewTarget.phoneNumber        || '—' },
    { label: 'Gender',        value: viewTarget.gender             || '—' },
    { label: 'Date of Birth', value: fmtDate(viewTarget.dateOfBirth) },
    { label: 'Last Login',    value: fmtDateTime(viewTarget.lastLogin) },
    { label: 'Joined On',     value: fmtDateTime(viewTarget.createdAt) },
  ] : []

  /* ── helpers ── */
  function toggleIcon(status) {
    return String(status) === 'ACTIVE' ? 'bi-person-slash' : 'bi-person-check'
  }
  function toggleTitle(status) {
    return String(status) === 'ACTIVE' ? 'Block User' : 'Activate User'
  }

  return (
    <AdminLayout>
      <AdminBreadcrumb crumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'User Management' },
      ]} />

      <div className="adm-content">

        {/* Page header */}
        <div className="pg-header">
          <div className="pg-title">User Management</div>
          <div className="pg-actions">
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="bi bi-plus-lg"></i> Add User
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
        <div className="stats" style={{ gridTemplateColumns: 'repeat(5,1fr)' }}>
          <AdminStatCard icon="bi-people-fill"       label="Total Users"  value={stats?.totalUsers}   sub="All accounts"  loading={loading} />
          <AdminStatCard icon="bi-person-fill"       label="Customers"    value={stats?.customers}    sub="Regular users" loading={loading} />
          <AdminStatCard icon="bi-shield-fill"       label="Admins"       value={stats?.admins}       sub="Admin users"   loading={loading} />
          <AdminStatCard icon="bi-check-circle-fill" label="Active"       value={stats?.activeUsers}  sub="Active now"    loading={loading} />
          <AdminStatCard icon="bi-slash-circle"      label="Blocked"      value={stats?.blockedUsers} sub="Blocked"       loading={loading} />
        </div>

        {/* ── TABLE ── */}
        <div className="sc">
          <div className="sc-head">
            <div className="sc-title">All Users</div>
            <AdminFilterBar filters={[
              {
                type: 'search', id: 'q',
                placeholder: 'Search name, email or phone…',
                value: search, onChange: resetPage(setSearch),
              },
              {
                type: 'select', id: 'role',
                value: filterRole, onChange: resetPage(setFilterRole),
                options: [
                  { label: 'All Roles',  value: '' },
                  { label: 'Customer',   value: 'CUSTOMER' },
                  { label: 'Admin',      value: 'ADMIN' },
                ],
              },
              {
                type: 'select', id: 'status',
                value: filterStatus, onChange: resetPage(setFilterStatus),
                options: [
                  { label: 'All Status', value: '' },
                  { label: 'Active',     value: 'ACTIVE' },
                  { label: 'Blocked',    value: 'BLOCKED' },
                ],
              },
            ]} />
          </div>

          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Role</th>
                  <th>Gender</th>
                  <th>DOB</th>
                  <th>Status</th>
                  <th style={{ width: 100 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[50, 130, 170, 100, 80, 70, 90, 70, 90].map((w, j) => (
                          <td key={j}>
                            <div style={{ height: 12, background: '#e8e3dc', borderRadius: 4, width: w }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : paginated.length === 0
                  ? (
                      <tr>
                        <td colSpan={9}>
                          <div className="empty">
                            <i className="bi bi-people"></i>
                            <p>No users found.</p>
                          </div>
                        </td>
                      </tr>
                    )
                  : paginated.map(user => (
                      <tr key={user.userId}>
                        <td>
                          <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
                            #{user.userId}
                          </code>
                        </td>
                        <td><strong>{user.fullName}</strong></td>
                        <td style={{ fontSize: '.78rem', color: 'var(--muted)' }}>{user.email}</td>
                        <td style={{ fontFamily: "'DM Mono',monospace", fontSize: '.78rem' }}>
                          {user.phoneNumber || '—'}
                        </td>
                        <td>{roleBadge(user.role)}</td>
                        <td style={{ fontSize: '.8rem', color: 'var(--muted)' }}>
                          {user.gender
                            ? user.gender.charAt(0) + user.gender.slice(1).toLowerCase()
                            : '—'}
                        </td>
                        <td style={{ fontSize: '.78rem', fontFamily: "'DM Mono',monospace" }}>
                          {fmtDate(user.dateOfBirth)}
                        </td>
                        <td><AdminStatusBadge status={String(user.status)} /></td>
                        <td>
                          <div className="act-btns">
                            <button className="act act-view" title="View"
                              onClick={() => openView(user)}>
                              <i className="bi bi-eye"></i>
                            </button>
                            <button className="act act-edit" title="Edit"
                              onClick={() => openEdit(user)}>
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="act act-del"
                              title={toggleTitle(user.status)}
                              onClick={() => openToggle(user)}
                            >
                              <i className={`bi ${toggleIcon(user.status)}`}></i>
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
        title="Add User"
        size="md"
        onSubmit={handleAdd}
        submitLabel="Add User"
        saving={saving}
      >
        <UserForm values={addForm} onChange={handleAddChange} errors={formErrors} />
      </AdminFormModal>

      {/* ── EDIT MODAL ── */}
      <AdminFormModal
        show={editModal}
        onClose={() => setEditModal(false)}
        title="Edit User"
        size="md"
        onSubmit={handleEdit}
        submitLabel="Update User"
        saving={saving}
      >
        <UserForm values={editForm} onChange={handleEditChange} errors={formErrors} isEdit />
      </AdminFormModal>

      {/* ── VIEW MODAL ── */}
      <AdminViewModal
        show={viewModal}
        onClose={() => setViewModal(false)}
        title="User Details"
        size="md"
        fields={viewFields}
      >
        {viewTarget && (
          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end' }}>
            <button
              className={`btn btn-sm ${String(viewTarget.status) === 'ACTIVE' ? 'btn-danger' : 'btn-success'}`}
              onClick={() => {
                setViewModal(false)
                openToggle(viewTarget)
              }}
            >
              <i className={`bi ${toggleIcon(viewTarget.status)} me-1`}></i>
              {String(viewTarget.status) === 'ACTIVE' ? 'Block User' : 'Activate User'}
            </button>
          </div>
        )}
      </AdminViewModal>

      {/* ── CONFIRM TOGGLE ── */}
      <AdminConfirmModal
        show={confirmModal}
        onClose={() => setConfirmModal(false)}
        onConfirm={handleConfirmToggle}
        title={String(toggleTarget?.status) === 'ACTIVE' ? 'Block User' : 'Activate User'}
        icon={String(toggleTarget?.status) === 'ACTIVE' ? '🚫' : '✅'}
        message={
          toggleTarget
            ? String(toggleTarget.status) === 'ACTIVE'
              ? `Block "${toggleTarget.fullName}"? They will not be able to login.`
              : `Activate "${toggleTarget.fullName}"? They will regain access.`
            : ''
        }
        confirmLabel={String(toggleTarget?.status) === 'ACTIVE' ? 'Block' : 'Activate'}
        danger={String(toggleTarget?.status) === 'ACTIVE'}
        loading={toggling}
      />

      <AdminToast toast={toast} onDone={() => setToast(null)} />
    </AdminLayout>
  )
}