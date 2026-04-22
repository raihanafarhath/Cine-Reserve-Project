import { Link } from 'react-router-dom'

/**
 * crumbs: Array of { label, to? }
 * Last item is current page (no link).
 *
 * Example:
 *   crumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Dashboard' }]}
 */
export default function AdminBreadcrumb({ crumbs = [] }) {
  return (
    <div className="breadcrumb-bar">
      {crumbs.map((c, i) => {
        const isLast = i === crumbs.length - 1
        return (
          <span key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {isLast ? (
              <span className="bc-current">{c.label}</span>
            ) : (
              <>
                <Link to={c.to || '#'} className="bc-item">{c.label}</Link>
                <span className="bc-sep">
                  <i className="bi bi-chevron-right"></i>
                </span>
              </>
            )}
          </span>
        )
      })}
    </div>
  )
}