import CascadeLocationSelector from './CascadeLocationSelector'

const STATUSES = ['ACTIVE', 'INACTIVE', 'CLOSED']

export default function TheatreForm({ values, onChange, errors = {}, cities = [], isEdit = false }) {
  function inp(field, extra = {}) {
    return {
      className: `fctl${errors[field] ? ' err' : ''}`,
      value: values[field] ?? '',
      onChange: e => onChange(field, e.target.value),
      ...extra,
    }
  }

  return (
    <>
      {/* ── Cascading City Selector ── */}
      <CascadeLocationSelector
        cities={cities}
        selectedCity={values.cityId}
        onCityChange={val => onChange('cityId', val)}
        error={errors.cityId}
      />

      {/* ── Rest of the form ── */}
      <div className="form-grid">

        {/* Theatre Name */}
        <div className="form-group">
          <label className="flabel">
            Theatre Name <span className="req">*</span>
          </label>
          <input {...inp('theatreName')} placeholder="e.g. INOX Prozone" />
          {errors.theatreName && <span className="ferr show">{errors.theatreName}</span>}
        </div>

        {/* Contact Number */}
        <div className="form-group">
          <label className="flabel">
            Contact Number <span className="req">*</span>
          </label>
          <input
            {...inp('contactNumber')}
            placeholder="10–15 digit number"
            maxLength={15}
            inputMode="numeric"
          />
          {errors.contactNumber && <span className="ferr show">{errors.contactNumber}</span>}
        </div>

        {/* Street */}
        <div className="form-group">
          <label className="flabel">
            Street <span className="req">*</span>
          </label>
          <input {...inp('street')} placeholder="Street / Road name" />
          {errors.street && <span className="ferr show">{errors.street}</span>}
        </div>

        {/* Area */}
        <div className="form-group">
          <label className="flabel">
            Area <span className="req">*</span>
          </label>
          <input {...inp('area')} placeholder="Area / Locality" />
          {errors.area && <span className="ferr show">{errors.area}</span>}
        </div>

        {/* Pincode */}
        <div className="form-group">
          <label className="flabel">
            Pincode <span className="req">*</span>
          </label>
          <input
            {...inp('pincode')}
            placeholder="6-digit pincode"
            maxLength={6}
            inputMode="numeric"
          />
          {errors.pincode && <span className="ferr show">{errors.pincode}</span>}
        </div>

        {/* Landmark — OPTIONAL */}
        <div className="form-group">
          <label className="flabel">Landmark</label>
          <input {...inp('landmark')} placeholder="Nearby landmark (optional)" />
          {errors.landmark && <span className="ferr show">{errors.landmark}</span>}
          <span className="fhint">Optional</span>
        </div>

        {/* Status */}
        <div className="form-group">
          <label className="flabel">
            Status <span className="req">*</span>
          </label>
          <select {...inp('status')}>
            <option value="" disabled>Select status</option>
            {STATUSES.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {errors.status && <span className="ferr show">{errors.status}</span>}
        </div>

      </div>
    </>
  )
}