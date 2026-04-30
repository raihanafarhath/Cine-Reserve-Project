import ScreenCascadeSelector from './ScreenCascadeSelector'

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
      {!isEdit && (
        <ScreenCascadeSelector
          theatres={theatres}
          cities={cities}
          selectedTheatre={values.theatreId}
          onTheatreChange={val => onChange('theatreId', val)}
          error={errors.theatreId}
        />
      )}

      {isEdit && values.theatreName && (
        <div style={{
          background: 'var(--beige)', borderRadius: 8,
          padding: '10px 14px', marginBottom: 16,
          fontSize: '.82rem', color: 'var(--muted)',
        }}>
          <i className="bi bi-building me-2"></i>
          Theatre: <strong style={{ color: 'var(--text)' }}>
            {values.theatreName}
          </strong>
          <span style={{ marginLeft: 8, fontSize: '.72rem' }}>
            (Theatre cannot be changed after creation)
          </span>
        </div>
      )}

      <div className="form-grid">

        {/* Screen Name */}
        <div className="form-group">
          <label className="flabel">
            Screen Name <span className="req">*</span>
          </label>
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
          <label className="flabel">
            Total Seats <span className="req">*</span>
          </label>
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

        {/* Seats Per Row — only on add, can't change after creation */}
        {!isEdit && (
          <div className="form-group">
            <label className="flabel">
              Seats Per Row <span className="req">*</span>
            </label>
            <input
              className={`fctl${errors.seatsPerRow ? ' err' : ''}`}
              type="number"
              min={5}
              max={30}
              placeholder="e.g. 10"
              value={values.seatsPerRow ?? 10}
              onChange={e => onChange('seatsPerRow', e.target.value)}
            />
            {errors.seatsPerRow
              ? <span className="ferr show">{errors.seatsPerRow}</span>
              : <span className="fhint">
                  Seats per row (5–30). Rows will be named A, B, C…
                </span>
            }
          </div>
        )}

      </div>
    </>
  )
}