/**
 * CityForm — controlled form for Add / Edit city.
 *
 * Props:
 *   values        — { cityName, state }
 *   onChange(field, value) — updater
 *   errors        — { cityName?, state? }
 *   showStatus    — boolean (show status field on edit)
 *   statusValue   — string
 *   onStatusChange(value) — updater
 */
export default function CityForm({
  values,
  onChange,
  errors = {},
  showStatus = false,
  statusValue,
  onStatusChange,
}) {
  return (
    <div className="form-grid cols-1">
      {/* City Name */}
      <div className="form-group">
        <label className="flabel">City Name</label>
        <input
          className={`fctl${errors.cityName ? ' err' : ''}`}
          placeholder="e.g. Chennai"
          value={values.cityName}
          onChange={e => onChange('cityName', e.target.value)}
        />
        {errors.cityName && (
          <span className="ferr show">{errors.cityName}</span>
        )}
      </div>

      {/* State */}
      <div className="form-group">
        <label className="flabel">State</label>
        <input
          className={`fctl${errors.state ? ' err' : ''}`}
          placeholder="e.g. Tamil Nadu"
          value={values.state}
          onChange={e => onChange('state', e.target.value)}
        />
        {errors.state && (
          <span className="ferr show">{errors.state}</span>
        )}
      </div>

      {/* Status — only shown in edit mode */}
      {showStatus && (
        <div className="form-group">
          <label className="flabel">Status</label>
          <select
            className="fctl"
            value={statusValue}
            onChange={e => onStatusChange(e.target.value)}
          >
            <option value="ACTIVE">Active</option>
            <option value="INACTIVE">Inactive</option>
          </select>
        </div>
      )}
    </div>
  )
}