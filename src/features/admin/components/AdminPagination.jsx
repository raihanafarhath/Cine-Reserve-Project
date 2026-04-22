/**
 * AdminPagination — reusable pagination component.
 *
 * Props:
 *   total       — total number of items
 *   perPage     — items per page
 *   page        — current page (1-based)
 *   onPageChange(newPage) — callback
 */
export default function AdminPagination({ total, perPage, page, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(total / perPage))
  const start = total === 0 ? 0 : (page - 1) * perPage + 1
  const end   = Math.min(page * perPage, total)

  function pages() {
    const arr = []
    for (let p = 1; p <= totalPages; p++) {
      const dist = Math.abs(p - page)
      if (p === 1 || p === totalPages || dist <= 1) {
        arr.push({ type: 'page', p })
      } else if (dist === 2) {
        arr.push({ type: 'ellipsis', p })
      }
    }
    // deduplicate ellipsis
    return arr.filter((item, i, self) =>
      item.type !== 'ellipsis' || (i > 0 && self[i - 1].type !== 'ellipsis')
    )
  }

  if (total === 0) return null

  return (
    <div className="pagination-wrap">
      <div className="pg-info">
        Showing {start}–{end} of {total}
      </div>
      <div className="pg-btns">
        <button
          className="pg-btn"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
        >
          <i className="bi bi-chevron-left"></i>
        </button>

        {pages().map((item, i) =>
          item.type === 'ellipsis' ? (
            <button key={`e-${i}`} className="pg-btn" disabled>…</button>
          ) : (
            <button
              key={item.p}
              className={`pg-btn${item.p === page ? ' active' : ''}`}
              onClick={() => onPageChange(item.p)}
            >
              {item.p}
            </button>
          )
        )}

        <button
          className="pg-btn"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          <i className="bi bi-chevron-right"></i>
        </button>
      </div>
    </div>
  )
}