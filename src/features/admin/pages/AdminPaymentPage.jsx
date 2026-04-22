import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'

import AdminLayout      from '../components/AdminLayout'
import AdminBreadcrumb  from '../components/AdminBreadcrumb'
import AdminStatCard    from '../components/AdminStatCard'
import AdminFilterBar   from '../components/AdminFilterBar'
import AdminPagination  from '../components/AdminPagination'
import AdminViewModal   from '../components/AdminViewModal'
import AdminStatusBadge from '../components/AdminStatusBadge'
import AdminToast       from '../components/AdminToast'
import { usePaymentAdmin } from '../hooks/usePaymentAdmin'

const PER_PAGE = 10

/* ── helpers ── */
function fmtRupee(n) {
  if (n == null) return '—'
  return '₹' + Number(n).toLocaleString('en-IN')
}

function fmtDateTime(val) {
  if (!val) return '—'
  const d = new Date(val)
  return isNaN(d) ? String(val) : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
}

function fmtDate(val) {
  if (!val) return '—'
  const d = new Date(val)
  return isNaN(d) ? String(val).slice(0, 10) : d.toLocaleDateString('en-IN')
}

function fmtTime(val) {
  if (!val) return '—'
  const d = new Date(val)
  return isNaN(d) ? String(val).slice(11, 16) : d.toLocaleTimeString('en-IN', { timeStyle: 'short' })
}

/* ── payment mode icon ── */
function ModeTag({ mode }) {
  const icons = {
    CARD:       'bi-credit-card-fill',
    UPI:        'bi-phone-fill',
    WALLET:     'bi-wallet2',
    NETBANKING: 'bi-bank',
  }
  return (
    <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '.8rem' }}>
      <i className={`bi ${icons[mode] || 'bi-cash'}`} style={{ opacity: .7 }}></i>
      {mode || '—'}
    </span>
  )
}

export default function AdminPaymentPage() {
  const [searchParams] = useSearchParams()
  const { payments, stats, loading, error } = usePaymentAdmin()

  /* ── filter state ── */
  const [search,       setSearch]      = useState(searchParams.get('q') || '')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterMode,   setFilterMode]   = useState('')
  const [page,         setPage]         = useState(1)

  /* ── view modal ── */
  const [viewModal,  setViewModal]  = useState(false)
  const [viewTarget, setViewTarget] = useState(null)

  /* ── toast ── */
  const [toast, setToast] = useState(null)

  /* ── unique payment modes for filter ── */
  const uniqueModes = useMemo(() =>
    [...new Set(payments.map(p => p.paymentMode).filter(Boolean))].sort()
  , [payments])

  /* ── filtered + paginated ── */
  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim()
    return payments.filter(p => {
      const matchQ = !q
        || String(p.paymentId).includes(q)
        || String(p.bookingId).includes(q)
        || p.customerName?.toLowerCase().includes(q)
        || p.customerEmail?.toLowerCase().includes(q)
        || p.gatewayTransactionId?.toLowerCase().includes(q)
      const matchS = !filterStatus || String(p.paymentStatus) === filterStatus
      const matchM = !filterMode   || String(p.paymentMode)   === filterMode
      return matchQ && matchS && matchM
    })
  }, [payments, search, filterStatus, filterMode])

  const paginated = useMemo(() =>
    filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  , [filtered, page])

  function resetPage(fn) { return v => { fn(v); setPage(1) } }

  function openView(payment) {
    setViewTarget(payment)
    setViewModal(true)
  }

  /* ── view fields ── */
  const viewFields = viewTarget ? [
    { label: 'Payment ID',    value: `#${viewTarget.paymentId}` },
    { label: 'Status',        value: <AdminStatusBadge status={String(viewTarget.paymentStatus)} /> },
    { label: 'Booking ID',    value: `#${viewTarget.bookingId}` },
    { label: 'Amount',        value: <strong>{fmtRupee(viewTarget.amount)}</strong> },
    { label: 'Payment Mode',  value: <ModeTag mode={viewTarget.paymentMode} /> },
    { label: 'Payment Time',  value: fmtDateTime(viewTarget.paymentTime) },
    ...(viewTarget.refundTime
      ? [{ label: 'Refund Time', value: fmtDateTime(viewTarget.refundTime) }]
      : []),
    ...(viewTarget.customerName
      ? [{ label: 'Customer', value: viewTarget.customerName }]
      : []),
    ...(viewTarget.customerEmail
      ? [{ label: 'Email', value: viewTarget.customerEmail, full: true }]
      : []),
    ...(viewTarget.gatewayProvider
      ? [{ label: 'Gateway', value: viewTarget.gatewayProvider }]
      : []),
    ...(viewTarget.gatewayTransactionId
      ? [{ label: 'Transaction ID', value: viewTarget.gatewayTransactionId, full: true }]
      : []),
  ] : []

  /* ── stat card helpers — field names may vary by your PaymentStatsResponseDTO ── */
  // Adjust these field names to match your actual PaymentStatsResponseDTO getters:
  //   e.g. stats.totalRevenue, stats.pendingCount, stats.failedCount, stats.refundedAmount
  // Common patterns:
  const totalRevenue   = stats?.totalRevenue   ?? stats?.successAmount ?? null
  const pendingCount   = stats?.pendingCount   ?? stats?.pending       ?? null
  const failedCount    = stats?.failedCount    ?? stats?.failed        ?? null
  const refundedAmount = stats?.refundedAmount ?? stats?.refunded      ?? null
  const successCount   = stats?.successCount   ?? stats?.success       ?? null
  const totalCount     = stats?.totalCount     ?? stats?.total         ?? null

  return (
    <AdminLayout>
      <AdminBreadcrumb crumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Payment Management' },
      ]} />

      <div className="adm-content">
        <div className="pg-header">
          <div className="pg-title">Payment Management</div>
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

        {/* ── STAT CARDS — matching HTML reference ── */}
        <div className="stats" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
          <AdminStatCard
            icon="bi-check-circle-fill"
            label="Total Revenue"
            value={totalRevenue != null ? fmtRupee(totalRevenue) : null}
            sub="Successful payments"
            loading={loading}
          />
          <AdminStatCard
            icon="bi-arrow-repeat"
            label="Pending"
            value={pendingCount}
            sub="Awaiting completion"
            loading={loading}
          />
          <AdminStatCard
            icon="bi-x-circle-fill"
            label="Failed"
            value={failedCount}
            sub="Failed transactions"
            loading={loading}
          />
          <AdminStatCard
            icon="bi-arrow-counterclockwise"
            label="Refunded"
            value={refundedAmount != null ? fmtRupee(refundedAmount) : null}
            sub="Amount refunded"
            loading={loading}
          />
        </div>

        {/* ── TABLE ── */}
        <div className="sc">
          <div className="sc-head">
            <div className="sc-title">All Payments</div>
            <AdminFilterBar filters={[
              {
                type: 'search', id: 'q',
                placeholder: 'Search payment ID, booking, customer…',
                value: search, onChange: resetPage(setSearch),
              },
              {
                type: 'select', id: 'status',
                value: filterStatus, onChange: resetPage(setFilterStatus),
                options: [
                  { label: 'All Status',  value: '' },
                  { label: 'Success',     value: 'SUCCESS' },
                  { label: 'Pending',     value: 'PENDING' },
                  { label: 'Failed',      value: 'FAILED' },
                  { label: 'Refunded',    value: 'REFUNDED' },
                ],
              },
              {
                type: 'select', id: 'mode',
                value: filterMode, onChange: resetPage(setFilterMode),
                options: [
                  { label: 'All Modes', value: '' },
                  ...uniqueModes.map(m => ({ label: m, value: m })),
                  // fallback if no data yet:
                  ...(['CARD', 'UPI', 'WALLET', 'NETBANKING']
                    .filter(m => !uniqueModes.includes(m))
                    .map(m => ({ label: m, value: m }))),
                ],
              },
            ]} />
          </div>

          <div className="tbl-wrap">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Booking ID</th>
                  <th>Customer</th>
                  <th>Amount</th>
                  <th>Mode</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Time</th>
                  <th style={{ width: 60 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[60, 80, 130, 80, 80, 80, 90, 60, 50].map((w, j) => (
                          <td key={j}>
                            <div style={{ height: 12, background: '#e8e3dc', borderRadius: 4, width: w }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : paginated.length === 0
                  ? (
                      <tr><td colSpan={9}>
                        <div className="empty">
                          <i className="bi bi-credit-card"></i>
                          <p>No payments found.</p>
                        </div>
                      </td></tr>
                    )
                  : paginated.map(p => (
                      <tr key={p.paymentId}>
                        <td>
                          <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
                            #{p.paymentId}
                          </code>
                        </td>
                        <td>
                          <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
                            #{p.bookingId}
                          </code>
                        </td>
                        <td>
                          <div style={{ fontSize: '.82rem' }}>{p.customerName || '—'}</div>
                          {p.customerEmail && (
                            <div style={{ fontSize: '.7rem', color: 'var(--muted)' }}>{p.customerEmail}</div>
                          )}
                        </td>
                        <td><strong>{fmtRupee(p.amount)}</strong></td>
                        <td><ModeTag mode={p.paymentMode} /></td>
                        <td><AdminStatusBadge status={String(p.paymentStatus)} /></td>
                        <td style={{ fontFamily: "'DM Mono',monospace", fontSize: '.78rem' }}>
                          {fmtDate(p.paymentTime)}
                        </td>
                        <td style={{ fontFamily: "'DM Mono',monospace", fontSize: '.78rem' }}>
                          {fmtTime(p.paymentTime)}
                        </td>
                        <td>
                          <div className="act-btns">
                            <button
                              className="act act-view"
                              title="View details"
                              onClick={() => openView(p)}
                            >
                              <i className="bi bi-eye"></i>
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

      {/* ── VIEW MODAL — matches HTML reference exactly ── */}
      <AdminViewModal
        show={viewModal}
        onClose={() => setViewModal(false)}
        title="Payment Details"
        size="sm"
        fields={viewFields}
      >
        {/* Refund section — shown only for SUCCESS payments, mirroring HTML reference */}
        {viewTarget && String(viewTarget.paymentStatus) === 'SUCCESS' && (
          <div style={{
            marginTop: 14,
            padding: 14,
            background: 'var(--beige)',
            borderRadius: 8,
            border: '1px solid var(--border)',
          }}>
            <div style={{
              fontSize: '.72rem', fontWeight: 700,
              color: 'var(--muted)', marginBottom: 8,
              letterSpacing: '.8px', textTransform: 'uppercase',
            }}>
              Refund Action
            </div>
            <p style={{ fontSize: '.8rem', color: 'var(--muted)', marginBottom: 10 }}>
              No direct refund endpoint is exposed in the current backend API.
              To process a refund, update the payment status through your payment gateway or backend admin tools.
            </p>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => {
                setViewModal(false)
                setToast({
                  message: 'Refund endpoint not available. Please process via backend.',
                  type: 'info',
                })
              }}
            >
              <i className="bi bi-arrow-counterclockwise"></i> Issue Refund
            </button>
          </div>
        )}
      </AdminViewModal>

      <AdminToast toast={toast} onDone={() => setToast(null)} />
    </AdminLayout>
  )
}