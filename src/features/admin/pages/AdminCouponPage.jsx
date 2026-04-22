import { useState, useMemo } from 'react'

import AdminLayout       from '../components/AdminLayout'
import AdminBreadcrumb   from '../components/AdminBreadcrumb'
import AdminFilterBar    from '../components/AdminFilterBar'
import AdminPagination   from '../components/AdminPagination'
import AdminFormModal    from '../components/AdminFormModal'
import AdminViewModal    from '../components/AdminViewModal'
import AdminConfirmModal from '../components/AdminConfirmModal'
import AdminToast        from '../components/AdminToast'
import CouponForm        from '../components/CouponForm'
import { useCouponAdmin } from '../hooks/useCouponAdmin'

const PER_PAGE = 10

const EMPTY_FORM = {
  couponCode: '', description: '', discountType: '',
  discountValue: '', minBookingAmount: '0',
  maxDiscountAmount: '0', expiryDate: '', usageLimit: '',
}

/* ── helpers ── */
function fmtRupee(n) { return n != null ? `₹${Number(n).toLocaleString('en-IN')}` : '—' }
function fmtDate(val) { return val ? String(val).slice(0, 10) : '—' }
function isExpired(dateStr) { return dateStr && new Date(dateStr) < new Date() }

/* ── discount display ── */
function discountLabel(coupon) {
  if (!coupon.discountType) return '—'
  return coupon.discountType === 'PERCENTAGE'
    ? `${coupon.discountValue}%`
    : fmtRupee(coupon.discountValue)
}

/* ── status badge ── */
function CouponStatusBadge({ active, expired }) {
  if (expired) return <span className="badge badge-ended">EXPIRED</span>
  return (
    <span className={`badge ${active ? 'badge-active' : 'badge-inactive'}`}>
      {active ? 'ACTIVE' : 'INACTIVE'}
    </span>
  )
}

/* ── validation — mirrors backend exactly ── */
function validate(values, isEdit) {
  const e = {}

  /* couponCode — add only, required, max 50, alphanumeric uppercase */
  if (!isEdit) {
    const code = (values.couponCode || '').trim()
    if (!code) {
      e.couponCode = 'Coupon code is required.'
    } else if (!/^[A-Z0-9]{2,50}$/.test(code)) {
      e.couponCode = 'Code must be 2–50 uppercase letters and numbers only (e.g. SAVE20).'
    }
  }

  /* description — optional, max 255 */
  if (values.description && values.description.length > 255) {
    e.description = 'Description must not exceed 255 characters.'
  }

  /* discountType — required */
  if (!values.discountType) {
    e.discountType = 'Discount type is required.'
  }

  /* discountValue — required, min 1; if PERCENTAGE max 100 */
  const dv = Number(values.discountValue)
  if (values.discountValue === '' || values.discountValue === null || values.discountValue === undefined) {
    e.discountValue = 'Discount value is required.'
  } else if (isNaN(dv) || dv < 1) {
    e.discountValue = 'Discount value must be at least 1.'
  } else if (values.discountType === 'PERCENTAGE' && dv > 100) {
    e.discountValue = 'Percentage discount cannot exceed 100.'
  }

  /* minBookingAmount — required, min 0 */
  const mba = Number(values.minBookingAmount)
  if (values.minBookingAmount === '' || isNaN(mba) || mba < 0) {
    e.minBookingAmount = 'Minimum booking amount must be 0 or more.'
  }

  /* maxDiscountAmount — optional, if provided must be >= 0 */
  if (values.maxDiscountAmount !== '' && values.maxDiscountAmount != null) {
    const mda = Number(values.maxDiscountAmount)
    if (isNaN(mda) || mda < 0) e.maxDiscountAmount = 'Must be 0 or more.'
  }

  /* usageLimit — required, min 1 */
  const ul = Number(values.usageLimit)
  if (!values.usageLimit || isNaN(ul) || ul < 1 || !Number.isInteger(ul)) {
    e.usageLimit = 'Usage limit must be a whole number of at least 1.'
  }

  /* expiryDate — required, must be future */
  if (!values.expiryDate) {
    e.expiryDate = 'Expiry date is required.'
  } else if (new Date(values.expiryDate) <= new Date()) {
    e.expiryDate = 'Expiry date must be a future date.'
  }

  return e
}

/* ── build API payload ── */
function buildPayload(values, isEdit) {
  const payload = {
    description:       values.description?.trim() || null,
    discountType:      values.discountType,
    discountValue:     Number(values.discountValue),
    minBookingAmount:  Number(values.minBookingAmount),
    maxDiscountAmount: Number(values.maxDiscountAmount) || 0,
    expiryDate:        values.expiryDate,
    usageLimit:        parseInt(values.usageLimit),
  }
  if (!isEdit) {
    payload.couponCode = values.couponCode.trim().toUpperCase()
  }
  return payload
}

export default function AdminCouponPage() {
  const {
    coupons, loading, error, saving,
    createCoupon, updateCoupon, toggleStatus,
  } = useCouponAdmin()

  /* ── filter state ── */
  const [search,       setSearch]      = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [page,         setPage]         = useState(1)

  /* ── modal state ── */
  const [addModal,     setAddModal]     = useState(false)
  const [editModal,    setEditModal]    = useState(false)
  const [viewModal,    setViewModal]    = useState(false)
  const [confirmModal, setConfirmModal] = useState(false)

  /* ── targets ── */
  const [formValues,    setFormValues]   = useState(EMPTY_FORM)
  const [formErrors,    setFormErrors]   = useState({})
  const [editTarget,    setEditTarget]   = useState(null)
  const [viewTarget,    setViewTarget]   = useState(null)
  const [toggleTarget,  setToggleTarget] = useState(null)
  const [toggling,      setToggling]     = useState(false)

  /* ── toast ── */
  const [toast, setToast] = useState(null)
  const showToast = (message, type = 'success') => setToast({ message, type })

  /* ── filtered + paginated ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return coupons.filter(c => {
      const matchQ = !q || c.couponCode?.toLowerCase().includes(q)
                       || c.description?.toLowerCase().includes(q)
      const matchS = !filterStatus
        || (filterStatus === 'ACTIVE'   && c.isActive)
        || (filterStatus === 'INACTIVE' && !c.isActive)
      return matchQ && matchS
    })
  }, [coupons, search, filterStatus])

  const paginated = useMemo(() =>
    filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  , [filtered, page])

  function resetPage(fn) { return v => { fn(v); setPage(1) } }

  /* ── form helpers ── */
  function handleChange(field, value) {
    setFormValues(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: '' }))
  }

  /* ── open add ── */
  function openAdd() {
    setFormValues(EMPTY_FORM)
    setFormErrors({})
    setAddModal(true)
  }

  /* ── open edit ── */
  function openEdit(coupon) {
    setFormValues({
      couponCode:        coupon.couponCode        || '',
      description:       coupon.description       || '',
      discountType:      coupon.discountType       || '',
      discountValue:     coupon.discountValue      ?? '',
      minBookingAmount:  coupon.minBookingAmount   ?? '0',
      maxDiscountAmount: coupon.maxDiscountAmount  ?? '0',
      expiryDate:        fmtDate(coupon.expiryDate),
      usageLimit:        coupon.usageLimit         ?? '',
    })
    setFormErrors({})
    setEditTarget(coupon)
    setEditModal(true)
  }

  /* ── open view ── */
  function openView(coupon) {
    setViewTarget(coupon)
    setViewModal(true)
  }

  /* ── open toggle confirm ── */
  function openToggle(coupon) {
    setToggleTarget(coupon)
    setConfirmModal(true)
  }

  /* ── submit add ── */
  async function handleAdd() {
    const errs = validate(formValues, false)
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    const result = await createCoupon(buildPayload(formValues, false))
    if (result.ok) {
      setAddModal(false)
      showToast('Coupon created successfully!')
      setPage(1)
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── submit edit ── */
  async function handleEdit() {
    const errs = validate(formValues, true)
    if (Object.keys(errs).length) { setFormErrors(errs); return }
    const result = await updateCoupon(editTarget.couponId, buildPayload(formValues, true))
    if (result.ok) {
      setEditModal(false)
      showToast('Coupon updated successfully!')
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── confirm toggle ── */
  async function handleConfirmToggle() {
    if (!toggleTarget) return
    setToggling(true)
    const result = await toggleStatus(toggleTarget.couponId, toggleTarget.isActive)
    setToggling(false)
    setConfirmModal(false)
    if (result.ok) {
      showToast(
        `Coupon ${result.nowActive ? 'activated' : 'deactivated'}.`,
        result.nowActive ? 'success' : 'info'
      )
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── usage progress ── */
  function UsageBar({ used, limit }) {
    const pct = limit > 0 ? Math.min(Math.round((used / limit) * 100), 100) : 0
    const color = pct >= 90 ? 'var(--red)' : pct >= 60 ? 'var(--amber)' : 'var(--green)'
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <div style={{
          flex: 1, height: 5, background: 'var(--beige2)',
          borderRadius: 3, overflow: 'hidden', minWidth: 50,
        }}>
          <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 3 }} />
        </div>
        <span style={{ fontSize: '.72rem', fontFamily: "'DM Mono',monospace", color: 'var(--muted)', whiteSpace: 'nowrap' }}>
          {used}/{limit}
        </span>
      </div>
    )
  }

  /* ── view fields ── */
  const viewFields = viewTarget ? [
    { label: 'Coupon ID',      value: `#${viewTarget.couponId}` },
    { label: 'Status',         value: <CouponStatusBadge active={viewTarget.isActive} expired={isExpired(viewTarget.expiryDate)} /> },
    {
      label: 'Coupon Code',
      value: (
        <span style={{ fontFamily: "'DM Mono',monospace", fontSize: '1rem', letterSpacing: 2, fontWeight: 700 }}>
          {viewTarget.couponCode}
        </span>
      ),
      full: true,
    },
    { label: 'Discount Type',  value: viewTarget.discountType },
    { label: 'Discount Value', value: discountLabel(viewTarget) },
    { label: 'Min Order',      value: fmtRupee(viewTarget.minBookingAmount) },
    { label: 'Max Discount',   value: viewTarget.maxDiscountAmount > 0 ? fmtRupee(viewTarget.maxDiscountAmount) : 'No cap' },
    { label: 'Expiry Date',    value: fmtDate(viewTarget.expiryDate) },
    { label: 'Usage Limit',    value: viewTarget.usageLimit },
    { label: 'Used Count',     value: viewTarget.usedCount },
    ...(viewTarget.description ? [{ label: 'Description', value: viewTarget.description, full: true }] : []),
  ] : []

  return (
    <AdminLayout>
      <AdminBreadcrumb crumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Coupon Management' },
      ]} />

      <div className="adm-content">
        <div className="pg-header">
          <div className="pg-title">Coupon Management</div>
          <div className="pg-actions">
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="bi bi-plus-lg"></i> Add Coupon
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

        {/* ── TABLE ── */}
        <div className="sc">
          <div className="sc-head">
            <div className="sc-title">All Coupons</div>
            <AdminFilterBar filters={[
              {
                type: 'search', id: 'q',
                placeholder: 'Search code or description…',
                value: search, onChange: resetPage(setSearch),
              },
              {
                type: 'select', id: 'status',
                value: filterStatus, onChange: resetPage(setFilterStatus),
                options: [
                  { label: 'All Status',  value: '' },
                  { label: 'Active',      value: 'ACTIVE' },
                  { label: 'Inactive',    value: 'INACTIVE' },
                ],
              },
            ]} />
          </div>

          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Code</th>
                  <th>Type</th>
                  <th>Discount</th>
                  <th>Min Order</th>
                  <th>Usage</th>
                  <th>Expiry</th>
                  <th>Status</th>
                  <th style={{ width: 100 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[50, 120, 80, 80, 90, 100, 90, 70, 90].map((w, j) => (
                          <td key={j}><div style={{ height: 12, background: '#e8e3dc', borderRadius: 4, width: w }} /></td>
                        ))}
                      </tr>
                    ))
                  : paginated.length === 0
                  ? (
                      <tr><td colSpan={9}>
                        <div className="empty">
                          <i className="bi bi-ticket-perforated"></i>
                          <p>No coupons found.</p>
                        </div>
                      </td></tr>
                    )
                  : paginated.map(coupon => {
                      const expired = isExpired(coupon.expiryDate)
                      return (
                        <tr key={coupon.couponId}>
                          <td>
                            <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
                              #{coupon.couponId}
                            </code>
                          </td>
                          <td>
                            <strong style={{ fontFamily: "'DM Mono',monospace", letterSpacing: 1 }}>
                              {coupon.couponCode}
                            </strong>
                          </td>
                          <td>
                            <span style={{ fontSize: '.76rem', color: 'var(--muted)' }}>
                              {coupon.discountType || '—'}
                            </span>
                          </td>
                          <td><strong>{discountLabel(coupon)}</strong></td>
                          <td>{fmtRupee(coupon.minBookingAmount)}</td>
                          <td style={{ minWidth: 100 }}>
                            <UsageBar used={coupon.usedCount} limit={coupon.usageLimit} />
                          </td>
                          <td>
                            <span style={{
                              fontFamily: "'DM Mono',monospace",
                              fontSize: '.78rem',
                              color: expired ? 'var(--red)' : 'var(--text)',
                            }}>
                              {fmtDate(coupon.expiryDate)}
                            </span>
                            {expired && (
                              <span className="badge badge-ended" style={{ marginLeft: 6, fontSize: '.6rem' }}>
                                EXPIRED
                              </span>
                            )}
                          </td>
                          <td>
                            <CouponStatusBadge active={coupon.isActive} expired={expired} />
                          </td>
                          <td>
                            <div className="act-btns">
                              <button className="act act-view" title="View" onClick={() => openView(coupon)}>
                                <i className="bi bi-eye"></i>
                              </button>
                              <button className="act act-edit" title="Edit" onClick={() => openEdit(coupon)}>
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                className="act act-del"
                                title={coupon.isActive ? 'Deactivate' : 'Activate'}
                                onClick={() => openToggle(coupon)}
                              >
                                <i className={`bi ${coupon.isActive ? 'bi-slash-circle' : 'bi-check-circle'}`}></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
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
        title="Add Coupon"
        size="sm"
        onSubmit={handleAdd}
        submitLabel="Add Coupon"
        saving={saving}
      >
        <CouponForm values={formValues} onChange={handleChange} errors={formErrors} />
      </AdminFormModal>

      {/* ── EDIT MODAL ── */}
      <AdminFormModal
        show={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Coupon"
        size="sm"
        onSubmit={handleEdit}
        submitLabel="Update Coupon"
        saving={saving}
      >
        <CouponForm values={formValues} onChange={handleChange} errors={formErrors} isEdit />
      </AdminFormModal>

      {/* ── VIEW MODAL ── */}
      <AdminViewModal
        show={viewModal}
        onClose={() => setViewModal(false)}
        title="Coupon Details"
        size="sm"
        fields={viewFields}
      />

      {/* ── CONFIRM TOGGLE ── */}
      <AdminConfirmModal
        show={confirmModal}
        onClose={() => setConfirmModal(false)}
        onConfirm={handleConfirmToggle}
        title={toggleTarget?.isActive ? 'Deactivate Coupon' : 'Activate Coupon'}
        icon={toggleTarget?.isActive ? '🚫' : '✅'}
        message={
          toggleTarget
            ? toggleTarget.isActive
              ? `Deactivate coupon "${toggleTarget.couponCode}"? Customers won't be able to use it.`
              : `Activate coupon "${toggleTarget.couponCode}"? It will become usable again.`
            : ''
        }
        confirmLabel={toggleTarget?.isActive ? 'Deactivate' : 'Activate'}
        danger={toggleTarget?.isActive}
        loading={toggling}
      />

      <AdminToast toast={toast} onDone={() => setToast(null)} />
    </AdminLayout>
  )
}