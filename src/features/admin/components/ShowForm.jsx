import ShowVenueCascade from './ShowVenueCascade'
import SeatPricingGrid  from './SeatPricingGrid'

export default function ShowForm({
  values, onChange, errors = {},
  movies, theatres, fetchScreens,
  isEdit = false, editShowObj = null,
  seatPricingRequired = false,   // ← passed from page (true on add, false on edit)
}) {
  const today = new Date().toISOString().split('T')[0]

  return (
    <>
      {/* VENUE (add only) */}
      {!isEdit && (
        <ShowVenueCascade
          movies={movies}
          theatres={theatres}
          fetchScreens={fetchScreens}
          selectedMovie={values.movieId}
          selectedState={values.state}
          selectedCity={values.cityId}
          selectedTheatre={values.theatreId}
          selectedScreen={values.screenId}
          onMovieChange={id => onChange('movieId', id)}
          onStateChange={val => onChange('state', val)}
          onCityChange={val => onChange('cityId', val)}
          onTheatreChange={id => { onChange('theatreId', id); onChange('screenId', '') }}
          onScreenChange={(id, obj) => {
            onChange('screenId', id)
            if (obj) {
              onChange('_screenSeats', obj.totalSeats)
              // auto-fill base price from screen if not yet set
              if (obj.basePrice != null) onChange('basePrice', obj.basePrice)
            }
          }}
          errors={{ movieId: errors.movieId, screenId: errors.screenId }}
        />
      )}

      {/* EDIT: locked info */}
      {isEdit && editShowObj && (
        <div style={{
          background: 'var(--beige)', borderRadius: 8,
          padding: '12px 14px', marginBottom: 16,
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
          gap: 10, fontSize: '.82rem',
        }}>
          <div><div className="flabel">Movie</div><strong>{editShowObj.movieName}</strong></div>
          <div><div className="flabel">Theatre</div><strong>{editShowObj.theatreName}</strong></div>
          <div><div className="flabel">City</div><strong>{editShowObj.cityName}</strong></div>
        </div>
      )}

      <div className="form-grid">
        {/* ADD: date range */}
        {!isEdit && (
          <>
            <div className="form-group">
              <label className="flabel">Start Date <span style={{ color: 'var(--red)' }}>*</span></label>
              <input
                type="date" min={today}
                className={`fctl${errors.startDate ? ' err' : ''}`}
                value={values.startDate ?? ''}
                onChange={e => onChange('startDate', e.target.value)}
              />
              {errors.startDate
                ? <span className="ferr show">{errors.startDate}</span>
                : <span className="fhint">Creates one show per day in the range</span>}
            </div>
            <div className="form-group">
              <label className="flabel">End Date <span style={{ color: 'var(--red)' }}>*</span></label>
              <input
                type="date" min={values.startDate || today}
                className={`fctl${errors.endDate ? ' err' : ''}`}
                value={values.endDate ?? ''}
                onChange={e => onChange('endDate', e.target.value)}
              />
              {errors.endDate && <span className="ferr show">{errors.endDate}</span>}
            </div>
          </>
        )}

        {/* EDIT: single date */}
        {isEdit && (
          <div className="form-group">
            <label className="flabel">Show Date <span style={{ color: 'var(--red)' }}>*</span></label>
            <input
              type="date"
              className={`fctl${errors.showDate ? ' err' : ''}`}
              value={values.showDate ?? ''}
              onChange={e => onChange('showDate', e.target.value)}
            />
            {errors.showDate && <span className="ferr show">{errors.showDate}</span>}
          </div>
        )}

        {/* Start Time */}
        <div className="form-group">
          <label className="flabel">Start Time <span style={{ color: 'var(--red)' }}>*</span></label>
          <input
            type="time"
            className={`fctl${errors.startTime ? ' err' : ''}`}
            value={values.startTime ?? ''}
            onChange={e => onChange('startTime', e.target.value)}
          />
          {errors.startTime && <span className="ferr show">{errors.startTime}</span>}
        </div>

        {/* End Time */}
        <div className="form-group">
          <label className="flabel">End Time <span style={{ color: 'var(--red)' }}>*</span></label>
          <input
            type="time"
            className={`fctl${errors.endTime ? ' err' : ''}`}
            value={values.endTime ?? ''}
            onChange={e => onChange('endTime', e.target.value)}
          />
          {errors.endTime && <span className="ferr show">{errors.endTime}</span>}
        </div>

        {/* Base Price */}
        <div className="form-group">
          <label className="flabel">Base Price (₹) <span style={{ color: 'var(--red)' }}>*</span></label>
          <input
            type="number" min="0" step="0.01" placeholder="e.g. 150"
            className={`fctl${errors.basePrice ? ' err' : ''}`}
            value={values.basePrice ?? ''}
            onChange={e => onChange('basePrice', e.target.value)}
          />
          {errors.basePrice
            ? <span className="ferr show">{errors.basePrice}</span>
            : <span className="fhint">Minimum base ticket price</span>}
        </div>

        {/* Edit: Screen ID */}
        {isEdit && (
          <div className="form-group">
            <label className="flabel">Screen ID <span style={{ color: 'var(--red)' }}>*</span></label>
            <input
              type="number" min="1" placeholder="Screen ID"
              className={`fctl${errors.screenId ? ' err' : ''}`}
              value={values.screenId ?? ''}
              onChange={e => onChange('screenId', e.target.value)}
            />
            {errors.screenId
              ? <span className="ferr show">{errors.screenId}</span>
              : <span className="fhint">Current: {editShowObj?.screenName || '—'} (ID: {editShowObj?.screenId})</span>}
          </div>
        )}

        {/* Add: screen capacity badge */}
        {!isEdit && values._screenSeats && (
          <div className="form-group">
            <label className="flabel">Screen Capacity</label>
            <div style={{
              padding: '9px 12px', background: 'var(--beige)',
              borderRadius: 7, fontSize: '.84rem',
              fontWeight: 700, color: 'var(--navy)',
              fontFamily: "'DM Mono',monospace",
            }}>
              {values._screenSeats} seats
            </div>
          </div>
        )}
      </div>

      {/* SEAT PRICING */}
      <div style={{ marginTop: 8 }}>
        <SeatPricingGrid
          pricing={values.seatPricing || {}}
          onChange={(type, val) => onChange('seatPricing', {
            ...(values.seatPricing || {}),
            [type]: val,
          })}
          errors={errors.seatPricing || {}}
          basePrice={Number(values.basePrice) || 0}
          required={seatPricingRequired}   // ✅ required on add, optional on edit
        />
      </div>
    </>
  )
}