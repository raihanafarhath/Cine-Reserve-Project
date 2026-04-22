/**
 * Converts any status string to the right CSS badge class.
 * Matches the badge-* classes in admincss.css
 */
const STATUS_MAP = {
  ACTIVE:    'badge-active',
  INACTIVE:  'badge-inactive',
  PENDING:   'badge-pending',
  SUCCESS:   'badge-success',
  RUNNING:   'badge-running',
  UPCOMING:  'badge-upcoming',
  ENDED:     'badge-ended',
  REFUNDED:  'badge-refunded',
  FAILED:    'badge-failed',
  ADMIN:     'badge-admin',
  CUSTOMER:  'badge-customer',
  CANCELLED: 'badge-inactive',
  BOOKED:    'badge-success',
}

export default function AdminStatusBadge({ status }) {
  if (!status) return null
  const key = status.toString().toUpperCase()
  const cls  = STATUS_MAP[key] || 'badge-pending'
  return (
    <span className={`badge ${cls}`}>
      {status}
    </span>
  )
}