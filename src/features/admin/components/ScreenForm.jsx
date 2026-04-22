import ScreenCascadeSelector from './ScreenCascadeSelector'

/**
 * ScreenForm — controlled form for Add / Edit screen.
 *
 * Props:
 *   values    — { screenName, totalSeats, theatreId (number|'') }
 *   onChange(field, value)
 *   errors    — { screenName?, totalSeats?, theatreId? }
 *   theatres  — AdminTheatreResponseDTO[] (ACTIVE, from hook)
 *   cities    — AdminCityResponseDTO[]    (ACTIVE, from hook)
 *   isEdit    — boolean (hides cascade on edit — theatre can't change)
 *
 * Validation rules mirroring backend:
 *   screenName  — required, max 50 chars
 *   totalSeats  — required, integer, 1–500
 *   theatreId   — required (only on add)
 */
export default function ScreenForm({
  values,
  onChange,
  errors = {},
  theatres = [],
  cities   = [],
  isEdit   = false,
}) {
  return (
    <>
      {/* ── Theatre cascade (hidden on edit — theatre can't be changed) ── */}
      {!isEdit && (
        <ScreenCascadeSelector
          theatres={theatres}
          cities={cities}
          selectedTheatre={values.theatreId}
          onTheatreChange={val => onChange('theatreId', val)}
          error={errors.theatreId}
        />
      )}

      {/* ── On edit: show which theatre this screen belongs to (read-only) ── */}
      {isEdit && values.theatreName && (
        <div style={{
          background: 'var(--beige)', borderRadius: 8,
          padding: '10px 14px', marginBottom: 16,
          fontSize: '.82rem', color: 'var(--muted)',
        }}>
          <i className="bi bi-building me-2"></i>
          Theatre: <strong style={{ color: 'var(--text)' }}>{values.theatreName}</strong>
          <span style={{ marginLeft: 8, fontSize: '.72rem' }}>
            (Theatre cannot be changed after creation)
          </span>
        </div>
      )}

      <div className="form-grid">

        {/* Screen Name */}
        <div className="form-group">
          <label className="flabel">Screen Name</label>
          <input
            className={`fctl${errors.screenName ? ' err' : ''}`}
            placeholder="e.g. Screen 1"
            maxLength={50}
            value={values.screenName ?? ''}
            onChange={e => onChange('screenName', e.target.value)}
          />
          {errors.screenName
            ? <span className="ferr show">{errors.screenName}</span>
            : <span className="fhint">Max 50 characters</span>
          }
        </div>

        {/* Total Seats */}
        <div className="form-group">
          <label className="flabel">Total Seats</label>
          <input
            className={`fctl${errors.totalSeats ? ' err' : ''}`}
            type="number"
            min={1}
            max={500}
            placeholder="e.g. 120"
            value={values.totalSeats ?? ''}
            onChange={e => onChange('totalSeats', e.target.value)}
          />
          {errors.totalSeats
            ? <span className="ferr show">{errors.totalSeats}</span>
            : <span className="fhint">Between 1 and 500</span>
          }
        </div>

      </div>
    </>
  )
}