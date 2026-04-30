// src/components/common/Breadcrumb.jsx
import { Link } from 'react-router-dom'

/**
 * Breadcrumb — customer-facing pages
 *
 * crumbs: Array of { label, to? }
 * Last item = current page (no link, muted).
 *
 * Usage:
 *   <Breadcrumb crumbs={[
 *     { label: 'Home', to: '/home' },
 *     { label: 'Movies', to: '/movies' },
 *     { label: 'Inception' },
 *   ]} />
 */
export default function Breadcrumb({ crumbs = [] }) {
  if (!crumbs.length) return null

  return (
    <div style={{
      background:   '#f2ede6',
      borderBottom: '1px solid #e0d8cf',
      padding:      '8px 0',
    }}>
      <div className="container">
        <ol className="custom-breadcrumb breadcrumb mb-0" style={{ flexWrap: 'nowrap', alignItems: 'center' }}>
          {crumbs.map((c, i) => {
            const isLast = i === crumbs.length - 1
            return (
              <li
                key={i}
                className={`breadcrumb-item${isLast ? ' active' : ''}`}
                style={{ fontSize: '0.82rem', whiteSpace: 'nowrap' }}
              >
                {isLast ? (
                  <span style={{ color: '#6b6560' }}>{c.label}</span>
                ) : (
                  <Link
                    to={c.to || '#'}
                    style={{ color: '#1b2a4a', textDecoration: 'none', fontWeight: 500 }}
                  >
                    {c.label}
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}