import { useState, useMemo, useCallback } from 'react'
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
import MovieForm         from '../components/MovieForm'
import { useMovieAdmin } from '../hooks/useMovieAdmin'

const PER_PAGE = 10

const EMPTY_FORM = {
  movieName: '', language: '', genre: '',
  durationMinutes: '', rating: '', ageRating: '',
  bannerUrl: '', posterUrl: '', trailerUrl: '', description: '',
  status: 'UPCOMING',
}

/* ── helpers ── */
function fmtDuration(mins) {
  if (!mins) return '—'
  const h = Math.floor(mins / 60)
  const m = mins % 60
  return h > 0 ? `${h}h ${m}m` : `${m}m`
}

function fmtDate(val) {
  if (!val) return '—'
  const d = new Date(val)
  return isNaN(d) ? val : d.toLocaleDateString('en-IN')
}

function statusLabel(s) {
  if (s === 'NOW_SHOWING') return 'Now Showing'
  if (s === 'UPCOMING')    return 'Upcoming'
  if (s === 'ENDED')       return 'Ended'
  return s
}

function nextStatusLabel(current) {
  if (current === 'NOW_SHOWING') return 'Mark as Ended'
  if (current === 'ENDED')       return 'Mark as Upcoming'
  if (current === 'UPCOMING')    return 'Mark as Now Showing'
  return 'Change Status'
}

function nextStatusValue(current) {
  if (current === 'NOW_SHOWING') return 'ENDED'
  if (current === 'ENDED')       return 'UPCOMING'
  if (current === 'UPCOMING')    return 'NOW_SHOWING'
  return 'UPCOMING'
}

/* ── URL validator ── */
function isValidUrl(val) {
  try { new URL(val); return true } catch { return false }
}

export default function AdminMoviePage() {
  const [searchParams] = useSearchParams()
  const {
    movies, totalElements, stats, loading, error, saving,
    currentPage, goToPage,
    createMovie, updateMovie, updateStatus, toggleStatus,
  } = useMovieAdmin()

  /* ── filter state ── */
  const [search,       setSearch]       = useState(searchParams.get('q') || '')
  const [filterLang,   setFilterLang]   = useState('')
  const [filterStatus, setFilterStatus] = useState('')

  /* ── modal state ── */
  const [addModal,     setAddModal]     = useState(false)
  const [editModal,    setEditModal]    = useState(false)
  const [viewModal,    setViewModal]    = useState(false)
  const [confirmModal, setConfirmModal] = useState(false)

  /* ── targets ── */
  const [formValues,   setFormValues]   = useState(EMPTY_FORM)
  const [formErrors,   setFormErrors]   = useState({})
  const [editTarget,   setEditTarget]   = useState(null)
  const [viewTarget,   setViewTarget]   = useState(null)
  const [toggleTarget, setToggleTarget] = useState(null)
  const [toggling,     setToggling]     = useState(false)

  /* ── toast ── */
  const [toast, setToast] = useState(null)
  const showToast = (message, type = 'success') => setToast({ message, type })

  /* ── build server params from current filters ── */
  const buildFilterParams = useCallback(() => {
    const params = {}
    if (search.trim())  params.name     = search.trim()
    if (filterLang)     params.language = filterLang
    // note: filterStatus is client-side only since your backend
    // admin endpoint doesn't filter by status — handled below
    return params
  }, [search, filterLang])

  /* ── unique languages for filter dropdown
       derived from current page — for a full list you'd need a
       separate /api/movies/languages endpoint, but this works fine ── */
  const uniqueLangs = useMemo(() =>
    [...new Set(movies.map(m => m.language).filter(Boolean))].sort()
  , [movies])

  /* ── status filter is applied client-side on the current page
       (since backend admin endpoint filters by name/genre/language only) ── */
  const displayedMovies = useMemo(() => {
    if (!filterStatus) return movies
    return movies.filter(m => m.status === filterStatus)
  }, [movies, filterStatus])

  /* ── page change handler (UI is 1-based, Spring is 0-based) ── */
  function handlePageChange(uiPage) {
    goToPage(uiPage - 1, buildFilterParams())
  }

  /* ── filter change handlers — reset to page 1 on server ── */
  function handleSearchChange(val) {
    setSearch(val)
    const params = {}
    if (val.trim())   params.name     = val.trim()
    if (filterLang)   params.language = filterLang
    goToPage(0, params)
  }

  function handleLangChange(val) {
    setFilterLang(val)
    const params = {}
    if (search.trim()) params.name     = search.trim()
    if (val)           params.language = val
    goToPage(0, params)
  }

  function handleStatusChange(val) {
    // status filter is purely client-side on the current page
    setFilterStatus(val)
  }

  /* ── form helpers ── */
  function handleFormChange(field, value) {
    setFormValues(prev => ({ ...prev, [field]: value }))
    if (formErrors[field]) setFormErrors(prev => ({ ...prev, [field]: '' }))
  }

  /* ── validation ── */
  function validate() {
    const e = {}
    const v = formValues

    if (!v.movieName?.trim())
      e.movieName = 'Movie name is required.'
    else if (v.movieName.trim().length > 100)
      e.movieName = 'Movie name must not exceed 100 characters.'

    if (!v.language)
      e.language = 'Language is required.'

    if (!v.genre?.trim())
      e.genre = 'Genre is required.'
    else if (!/^[A-Za-z0-9\s\-\/&,]+$/.test(v.genre.trim()))
      e.genre = 'Genre must contain only letters, numbers, hyphens, or slashes.'
    else if (v.genre.trim().length > 50)
      e.genre = 'Genre must not exceed 50 characters.'

    if (!v.durationMinutes && v.durationMinutes !== 0)
      e.durationMinutes = 'Duration is required.'
    else {
      const dur = Number(v.durationMinutes)
      if (isNaN(dur) || !Number.isInteger(dur))
        e.durationMinutes = 'Duration must be a whole number.'
      else if (dur < 1)
        e.durationMinutes = 'Duration must be at least 1 minute.'
    }

    if (v.rating !== '' && v.rating !== null && v.rating !== undefined) {
      const r = Number(v.rating)
      if (isNaN(r) || r < 1 || r > 10)
        e.rating = 'Rating must be between 1 and 10.'
    }

    if (!v.ageRating)
      e.ageRating = 'Age rating is required.'

    if (!v.status)
      e.status = 'Status is required.'

    if (!v.bannerUrl?.trim())
      e.bannerUrl = 'Banner URL is required.'
    else if (!isValidUrl(v.bannerUrl.trim()))
      e.bannerUrl = 'Enter a valid URL.'

    if (!v.posterUrl?.trim())
      e.posterUrl = 'Poster URL is required.'
    else if (!isValidUrl(v.posterUrl.trim()))
      e.posterUrl = 'Enter a valid URL.'

    if (!v.trailerUrl?.trim())
      e.trailerUrl = 'Trailer URL is required.'
    else if (!isValidUrl(v.trailerUrl.trim()))
      e.trailerUrl = 'Enter a valid URL.'

    if (!v.description?.trim())
      e.description = 'Description is required.'

    return e
  }

  /* ── build API payload ── */
  function buildPayload() {
    return {
      movieName:       formValues.movieName.trim(),
      language:        formValues.language,
      genre:           formValues.genre.trim(),
      durationMinutes: parseInt(formValues.durationMinutes),
      rating:          formValues.rating !== '' ? parseFloat(formValues.rating) : null,
      ageRating:       formValues.ageRating,
      bannerUrl:       formValues.bannerUrl.trim(),
      posterUrl:       formValues.posterUrl.trim(),
      trailerUrl:      formValues.trailerUrl.trim(),
      description:     formValues.description.trim(),
    }
  }

  /* ── open modals ── */
  function openAdd() {
    setFormValues(EMPTY_FORM)
    setFormErrors({})
    setEditTarget(null)
    setAddModal(true)
  }

  function openEdit(movie) {
    setFormValues({
      movieName:       movie.movieName       || '',
      language:        movie.language        || '',
      genre:           movie.genre           || '',
      durationMinutes: movie.durationMinutes || '',
      rating:          movie.rating          ?? '',
      ageRating:       movie.ageRating       || '',
      bannerUrl:       movie.bannerUrl       || '',
      posterUrl:       movie.posterUrl       || '',
      trailerUrl:      movie.trailerUrl      || '',
      description:     movie.description     || '',
      status:          movie.status          || 'UPCOMING',
    })
    setFormErrors({})
    setEditTarget(movie)
    setEditModal(true)
  }

  function openView(movie) {
    setViewTarget(movie)
    setViewModal(true)
  }

  function openToggle(movie) {
    setToggleTarget(movie)
    setConfirmModal(true)
  }

  /* ── submit add ── */
  async function handleAdd() {
    const errs = validate()
    if (Object.keys(errs).length) { setFormErrors(errs); return }

    const payload = { ...buildPayload(), status: formValues.status }
    const result = await createMovie(payload)
    if (result.ok) {
      setAddModal(false)
      showToast('Movie added successfully!')
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── submit edit ── */
  async function handleEdit() {
    const errs = validate()
    if (Object.keys(errs).length) { setFormErrors(errs); return }

    const result = await updateMovie(editTarget.movieId, buildPayload())
    if (!result.ok) {
      showToast(result.message, 'error')
      return
    }

    if (formValues.status !== editTarget.status) {
      const statusResult = await updateStatus(editTarget.movieId, formValues.status)
      if (!statusResult.ok) {
        showToast(statusResult.message, 'error')
        return
      }
    }

    setEditModal(false)
    showToast('Movie updated successfully!')
  }

  /* ── confirm toggle ── */
  async function handleConfirmToggle() {
    if (!toggleTarget) return
    setToggling(true)
    const result = await toggleStatus(toggleTarget.movieId, toggleTarget.status)
    setToggling(false)
    setConfirmModal(false)
    if (result.ok) {
      showToast(`Movie marked as ${statusLabel(result.newStatus)}.`)
    } else {
      showToast(result.message, 'error')
    }
  }

  /* ── view fields ── */
  const viewFields = viewTarget ? [
    { label: 'Movie ID',    value: `#${viewTarget.movieId}` },
    { label: 'Status',      value: <AdminStatusBadge status={viewTarget.status} /> },
    { label: 'Movie Name',  value: viewTarget.movieName },
    { label: 'Language',    value: viewTarget.language },
    { label: 'Genre',       value: viewTarget.genre },
    { label: 'Duration',    value: fmtDuration(viewTarget.durationMinutes) },
    { label: 'Rating',      value: viewTarget.rating ? `${viewTarget.rating} / 10` : '—' },
    { label: 'Age Rating',  value: viewTarget.ageRating || '—' },
    { label: 'Added On',    value: fmtDate(viewTarget.createdAt) },
    { label: 'Poster URL',  value: viewTarget.posterUrl
        ? <a href={viewTarget.posterUrl}  target="_blank" rel="noreferrer" style={{ color: 'var(--navy)', fontSize: '.8rem' }}>View Poster</a>
        : '—',
    },
    { label: 'Trailer URL', value: viewTarget.trailerUrl
        ? <a href={viewTarget.trailerUrl} target="_blank" rel="noreferrer" style={{ color: 'var(--navy)', fontSize: '.8rem' }}>View Trailer</a>
        : '—',
    },
    { label: 'Description', value: viewTarget.description || '—', full: true },
  ] : []

  /* ── render ── */
  return (
    <AdminLayout>
      <AdminBreadcrumb crumbs={[
        { label: 'Admin', to: '/admin/dashboard' },
        { label: 'Movie Management' },
      ]} />

      <div className="adm-content">

        {/* Page header */}
        <div className="pg-header">
          <div className="pg-title">Movie Management</div>
          <div className="pg-actions">
            <button className="btn btn-primary" onClick={openAdd}>
              <i className="bi bi-plus-lg"></i> Add Movie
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
        <div className="stats" style={{ gridTemplateColumns: 'repeat(4,1fr)' }}>
          <AdminStatCard icon="bi-collection-play-fill" label="Now Showing"  value={stats?.nowShowing} sub="Currently running"  loading={loading} />
          <AdminStatCard icon="bi-hourglass-split"      label="Upcoming"     value={stats?.upcoming}   sub="Releasing soon"    loading={loading} />
          <AdminStatCard icon="bi-archive-fill"         label="Ended"        value={stats?.ended}      sub="No longer showing" loading={loading} />
          <AdminStatCard icon="bi-film"                 label="Total Movies" value={stats?.total}      sub="All time"          loading={loading} />
        </div>

        {/* ── TABLE SECTION ── */}
        <div className="sc">
          <div className="sc-head">
            <div className="sc-title">All Movies</div>
            <AdminFilterBar filters={[
              {
                type: 'search', id: 'q',
                placeholder: 'Search name or genre…',
                value: search, onChange: handleSearchChange,
              },
              {
                type: 'select', id: 'lang',
                value: filterLang, onChange: handleLangChange,
                options: [
                  { label: 'All Languages', value: '' },
                  ...uniqueLangs.map(l => ({ label: l, value: l })),
                ],
              },
              {
                type: 'select', id: 'status',
                value: filterStatus, onChange: handleStatusChange,
                options: [
                  { label: 'All Status',  value: '' },
                  { label: 'Now Showing', value: 'NOW_SHOWING' },
                  { label: 'Upcoming',    value: 'UPCOMING' },
                  { label: 'Ended',       value: 'ENDED' },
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
                  <th>Language</th>
                  <th>Genre</th>
                  <th>Duration</th>
                  <th>Rating</th>
                  <th>Age</th>
                  <th>Status</th>
                  <th style={{ width: 100 }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <tr key={i}>
                        {[50, 150, 80, 100, 70, 60, 50, 80, 90].map((w, j) => (
                          <td key={j}>
                            <div style={{ height: 12, background: '#e8e3dc', borderRadius: 4, width: w }} />
                          </td>
                        ))}
                      </tr>
                    ))
                  : displayedMovies.length === 0
                  ? (
                      <tr>
                        <td colSpan={9}>
                          <div className="empty">
                            <i className="bi bi-film"></i>
                            <p>No movies found.</p>
                          </div>
                        </td>
                      </tr>
                    )
                  : displayedMovies.map(movie => (
                      <tr key={movie.movieId}>
                        <td>
                          <code style={{ fontFamily: "'DM Mono',monospace", fontSize: '.76rem' }}>
                            #{movie.movieId}
                          </code>
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {movie.posterUrl
                              ? <img
                                  src={movie.posterUrl}
                                  alt=""
                                  style={{ width: 28, height: 38, objectFit: 'cover', borderRadius: 4, flexShrink: 0 }}
                                  onError={e => { e.target.style.display = 'none' }}
                                />
                              : <div style={{ width: 28, height: 38, background: 'var(--beige2)', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                  <i className="bi bi-film" style={{ fontSize: '.7rem', color: 'var(--muted)' }}></i>
                                </div>
                            }
                            <strong>{movie.movieName}</strong>
                          </div>
                        </td>
                        <td>{movie.language}</td>
                        <td style={{ color: 'var(--muted)', fontSize: '.78rem' }}>{movie.genre}</td>
                        <td>{fmtDuration(movie.durationMinutes)}</td>
                        <td>
                          {movie.rating
                            ? <span style={{ fontFamily: "'DM Mono',monospace", fontWeight: 700 }}>
                                {movie.rating}
                                <span style={{ color: 'var(--muted)', fontWeight: 400 }}>/10</span>
                              </span>
                            : '—'}
                        </td>
                        <td>
                          {movie.ageRating
                            ? <span className="badge badge-pending" style={{ fontSize: '.65rem' }}>
                                {movie.ageRating}
                              </span>
                            : '—'}
                        </td>
                        <td><AdminStatusBadge status={movie.status} /></td>
                        <td>
                          <div className="act-btns">
                            <button className="act act-view" title="View" onClick={() => openView(movie)}>
                              <i className="bi bi-eye"></i>
                            </button>
                            <button className="act act-edit" title="Edit" onClick={() => openEdit(movie)}>
                              <i className="bi bi-pencil"></i>
                            </button>
                            <button
                              className="act act-del"
                              title={nextStatusLabel(movie.status)}
                              onClick={() => openToggle(movie)}
                            >
                              <i className="bi bi-arrow-repeat"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {/* totalElements drives server-side total; UI page is 1-based */}
          <AdminPagination
            total={totalElements}
            perPage={PER_PAGE}
            page={currentPage + 1}
            onPageChange={handlePageChange}
          />
        </div>
      </div>

      {/* ── ADD MODAL ── */}
      <AdminFormModal
        show={addModal}
        onClose={() => setAddModal(false)}
        title="Add Movie"
        size="lg"
        onSubmit={handleAdd}
        submitLabel="Add Movie"
        saving={saving}
      >
        <MovieForm values={formValues} onChange={handleFormChange} errors={formErrors} />
      </AdminFormModal>

      {/* ── EDIT MODAL ── */}
      <AdminFormModal
        show={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Movie"
        size="lg"
        onSubmit={handleEdit}
        submitLabel="Update Movie"
        saving={saving}
      >
        <MovieForm values={formValues} onChange={handleFormChange} errors={formErrors} isEdit />
      </AdminFormModal>

      {/* ── VIEW MODAL ── */}
      <AdminViewModal
        show={viewModal}
        onClose={() => setViewModal(false)}
        title="Movie Details"
        size="lg"
        fields={viewFields}
      />

      {/* ── CONFIRM TOGGLE ── */}
      <AdminConfirmModal
        show={confirmModal}
        onClose={() => setConfirmModal(false)}
        onConfirm={handleConfirmToggle}
        title="Change Movie Status"
        icon="🔄"
        message={
          toggleTarget
            ? `Change "${toggleTarget.movieName}" status from ${statusLabel(toggleTarget.status)} → ${statusLabel(nextStatusValue(toggleTarget.status))}?`
            : ''
        }
        confirmLabel="Confirm"
        danger={false}
        loading={toggling}
      />

      <AdminToast toast={toast} onDone={() => setToast(null)} />
    </AdminLayout>
  )
}