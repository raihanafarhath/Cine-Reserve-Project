import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDashboard }      from '../hooks/useDashboard'
import AdminLayout           from '../components/AdminLayout'
import AdminBreadcrumb       from '../components/AdminBreadcrumb'
import AdminStatCard         from '../components/AdminStatCard'
import AdminRevenueChart     from '../components/AdminRevenueChart'
import AdminDataTable        from '../components/AdminDataTable'
import AdminStatusBadge      from '../components/AdminStatusBadge'
import AdminToast            from '../components/AdminToast'

function fmtRupee(n) {
  if (n === undefined || n === null) return '—'
  return '₹' + Number(n).toLocaleString('en-IN')
}

function fmtDate(val) {
  if (!val) return '—'
  const d = new Date(val)
  return isNaN(d) ? val : d.toLocaleDateString('en-IN')
}

function fmtTime(val) {
  if (!val) return '—'
  return val.slice(0, 5)
}

function MonoCode({ children }) {
  return (
    <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
      {children}
    </code>
  )
}

const SHOW_COLUMNS = [
  { key: 'showId',     label: 'Show ID',    render: v => <MonoCode>#{v}</MonoCode> },
  { key: 'movieName',  label: 'Movie',      render: v => <strong>{v}</strong> },
  { key: 'theatreName',label: 'Theatre' },
  { key: 'screenName', label: 'Screen' },
  { key: 'showDate',   label: 'Date',       render: v => fmtDate(v) },
  { key: 'startTime',  label: 'Time',       render: (v, row) => `${fmtTime(v)} – ${fmtTime(row.endTime)}` },
  { key: 'basePrice',  label: 'Base Price', render: v => <strong>{fmtRupee(v)}</strong> },
  { key: 'status',     label: 'Status',     render: v => <AdminStatusBadge status={v} /> },
]

const PAYMENT_COLUMNS = [
  { key: 'paymentId',    label: 'Payment ID', render: v => <MonoCode>#{v}</MonoCode> },
  { key: 'amount',       label: 'Amount',     render: v => <strong>{fmtRupee(v)}</strong> },
  { key: 'paymentMode',  label: 'Mode' },
  { key: 'movieName',    label: 'Movie' },
  { key: 'customerName', label: 'Customer' },
  {
    key: 'paymentTime',
    label: 'Date & Time',
    render: v => {
      if (!v) return '—'
      const d = new Date(v)
      return isNaN(d) ? v : d.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    },
  },
]

export default function AdminDashboardPage() {
  const navigate = useNavigate()
  const { stats, revenueChart, recentShows, recentPayments, loading, error } = useDashboard()
  const [toast, setToast] = useState(null)

  return (
    <AdminLayout>
      <AdminBreadcrumb
        crumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Dashboard' },
        ]}
      />

      <div className="adm-content">
        <div className="pg-header">
          <div className="pg-title">Dashboard</div>
        </div>

        {error && (
          <div style={{
            background: '#fff0f0', border: '1px solid #dc3545',
            borderRadius: 8, color: '#dc3545',
            padding: '10px 16px', marginBottom: 20, fontSize: '.85rem',
          }}>
            <i className="bi bi-exclamation-triangle-fill me-2"></i>
            {error}
          </div>
        )}

        {/* Primary stat cards */}
        <div className="stats">
          <AdminStatCard icon="bi-building"           label="Active Theatres"  value={stats?.totalActiveTheatres} sub="Click to manage"      loading={loading} onClick={() => navigate('/admin/theatres')} />
          <AdminStatCard icon="bi-film"               label="Movies Running"   value={stats?.totalMoviesRunning}  sub="Click to manage"      loading={loading} onClick={() => navigate('/admin/movies')} />
          <AdminStatCard icon="bi-collection-play-fill" label="Today's Shows"  value={stats?.todayShows}          sub="Click to manage"      loading={loading} onClick={() => navigate('/admin/shows')} />
          <AdminStatCard icon="bi-currency-rupee"     label="Total Revenue"    value={stats ? fmtRupee(stats.totalRevenue) : null} sub="Successful payments" loading={loading} onClick={() => navigate('/admin/payments')} />
        </div>

        {!loading && stats && (
          <div className="stats" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 22 }}>
            <AdminStatCard icon="bi-ticket-perforated-fill" label="All-Time Bookings" value={stats.totalBookingsAllTime} sub="Total bookings ever" />
            <AdminStatCard icon="bi-calendar-check-fill"    label="Today's Bookings"  value={stats.totalBookingsToday}  sub="Booked today" />
            <AdminStatCard icon="bi-people-fill"            label="Active Users"       value={stats.totalActiveUsers}    sub="Registered customers" onClick={() => navigate('/admin/users')} />
          </div>
        )}

        {!loading && stats && (
          <div className="stats" style={{ gridTemplateColumns: 'repeat(3,1fr)', marginBottom: 22 }}>
            <AdminStatCard icon="bi-check-circle-fill" label="Successful Payments" value={stats.successfulPayments} sub="All time" />
            <AdminStatCard icon="bi-x-circle-fill"     label="Failed Payments"     value={stats.failedPayments}     sub="All time" />
            <AdminStatCard icon="bi-collection-play"   label="Total Shows"         value={stats.totalShows}         sub={`${stats.todayShows} today`} onClick={() => navigate('/admin/shows')} />
          </div>
        )}

        <AdminRevenueChart entries={revenueChart?.entries} loading={loading} />

        <AdminDataTable
          title="Recent Shows"
          columns={SHOW_COLUMNS}
          rows={recentShows}
          viewAllLink="/admin/shows"
          loading={loading}
          emptyMsg="No recent shows found."
        />

        <AdminDataTable
          title="Recent Payments"
          columns={PAYMENT_COLUMNS}
          rows={recentPayments}
          viewAllLink="/admin/payments"
          loading={loading}
          emptyMsg="No recent payments found."
        />
      </div>

      <AdminToast toast={toast} onDone={() => setToast(null)} />
    </AdminLayout>
  )
}