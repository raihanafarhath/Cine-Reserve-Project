import { useNavigate } from 'react-router-dom'

/**
 * Fully reusable admin data table.
 *
 * Props:
 *   title       — Section header text
 *   columns     — Array of { key, label, render?, width? }
 *                 render(value, row) → React node (optional custom cell)
 *   rows        — Array of data objects
 *   viewAllLink — Route to navigate to for "View All" button (optional)
 *   loading     — Show skeleton rows
 *   emptyMsg    — Message when no data
 *   actions     — Array of { icon, className, title, onClick(row) } for action buttons (optional)
 *   headerExtra — Extra JSX to render in the section header beside the title (optional)
 */
export default function AdminDataTable({
  title,
  columns = [],
  rows = [],
  viewAllLink,
  loading,
  emptyMsg = 'No data found.',
  actions = [],
  headerExtra,
}) {
  const navigate = useNavigate()

  const SKELETON_ROWS = 5

  return (
    <div className="sc">
      {/* Section header */}
      <div className="sc-head">
        <div className="sc-title">{title}</div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {headerExtra}
          {viewAllLink && (
            <button
              className="btn btn-primary btn-sm"
              onClick={() => navigate(viewAllLink)}
            >
              <i className="bi bi-arrow-right"></i> View All
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              {columns.map(col => (
                <th key={col.key} style={col.width ? { width: col.width } : {}}>
                  {col.label}
                </th>
              ))}
              {actions.length > 0 && <th style={{ width: 90 }}>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {loading
              ? Array.from({ length: SKELETON_ROWS }).map((_, ri) => (
                  <tr key={ri}>
                    {columns.map(col => (
                      <td key={col.key}>
                        <div style={{
                          height: 12, background: '#e8e3dc',
                          borderRadius: 4,
                          width: `${Math.random() * 40 + 40}%`,
                        }} />
                      </td>
                    ))}
                    {actions.length > 0 && (
                      <td>
                        <div style={{ height: 28, width: 80, background: '#e8e3dc', borderRadius: 6 }} />
                      </td>
                    )}
                  </tr>
                ))
              : rows.length === 0
              ? (
                  <tr>
                    <td colSpan={columns.length + (actions.length > 0 ? 1 : 0)}>
                      <div className="empty">
                        <i className="bi bi-inbox"></i>
                        <p>{emptyMsg}</p>
                      </div>
                    </td>
                  </tr>
                )
              : rows.map((row, ri) => (
                  <tr key={ri}>
                    {columns.map(col => (
                      <td key={col.key}>
                        {col.render
                          ? col.render(row[col.key], row)
                          : row[col.key] ?? '—'}
                      </td>
                    ))}
                    {actions.length > 0 && (
                      <td>
                        <div className="act-btns">
                          {actions.map((act, ai) => (
                            <button
                              key={ai}
                              className={`act ${act.className}`}
                              title={act.title}
                              onClick={() => act.onClick(row)}
                            >
                              <i className={`bi ${act.icon}`}></i>
                            </button>
                          ))}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}