/**
 * CouponForm — controlled form for Add / Edit coupon.
 *
 * Props:
 *   values    — {
 *     couponCode, description, discountType, discountValue,
 *     minBookingAmount, maxDiscountAmount, expiryDate, usageLimit
 *   }
 *   onChange(field, value)
 *   errors    — field → error string map
 *   isEdit    — boolean (couponCode field locked on edit)
 *
 * Backend validation mirrors:
 *   couponCode  — required, max 50, uppercase alphanumeric (add only)
 *   discountType — required: PERCENTAGE | FLAT
 *   discountValue — required, min 1
 *   minBookingAmount — required, min 0
 *   maxDiscountAmount — optional (only for PERCENTAGE), 0 = no cap
 *   expiryDate — required, must be future
 *   usageLimit — required, min 1
 *   description — optional, max 255
 */

const today = new Date().toISOString().split('T')[0]

export default function CouponForm({ values, onChange, errors = {}, isEdit = false }) {
  function inp(field, extra = {}) {
    return {
      className: `fctl${errors[field] ? ' err' : ''}`,
      value: values[field] ?? '',
      onChange: e => onChange(field, e.target.value),
      ...extra,
    }
  }

  const isPercentage = values.discountType === 'PERCENTAGE'

  return (
    <div className="form-grid cols-1">

      {/* Coupon Code — locked on edit */}
      <div className="form-group">
        <label className="flabel">
          Coupon Code <span style={{ color: 'var(--red)' }}>*</span>
        </label>
        <input
          {...inp('couponCode')}
          placeholder="e.g. SAVE20"
          maxLength={50}
          disabled={isEdit}
          style={{
            textTransform: 'uppercase',
            ...(isEdit ? { opacity: .6, cursor: 'not-allowed' } : {}),
          }}
          onChange={e => onChange('couponCode', e.target.value.toUpperCase())}
        />
        {errors.couponCode
          ? <span className="ferr show">{errors.couponCode}</span>
          : isEdit
            ? <span className="fhint">Coupon code cannot be changed after creation.</span>
            : <span className="fhint">2–50 uppercase letters and numbers only (e.g. SAVE20)</span>}
      </div>

      {/* Description */}
      <div className="form-group">
        <label className="flabel">Description</label>
        <input
          {...inp('description')}
          placeholder="e.g. Save 20% on orders above ₹400"
          maxLength={255}
        />
        {errors.description && <span className="ferr show">{errors.description}</span>}
        <span className="fhint">Optional — shown to customers</span>
      </div>

      {/* Discount Type */}
      <div className="form-group">
        <label className="flabel">
          Discount Type <span style={{ color: 'var(--red)' }}>*</span>
        </label>
        <select {...inp('discountType')}>
          <option value="">— Select Type —</option>
          <option value="PERCENTAGE">Percentage (%)</option>
          <option value="FLAT">Flat Amount (₹)</option>
        </select>
        {errors.discountType && <span className="ferr show">{errors.discountType}</span>}
      </div>

      {/* Discount Value */}
      <div className="form-group">
        <label className="flabel">
          Discount Value <span style={{ color: 'var(--red)' }}>*</span>
        </label>
        <div style={{ position: 'relative' }}>
          <span style={{
            position: 'absolute', left: 10, top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--muted)', fontSize: '.82rem', pointerEvents: 'none',
          }}>
            {isPercentage ? '%' : '₹'}
          </span>
          <input
            type="number"
            min="1"
            max={isPercentage ? '100' : undefined}
            step="0.01"
            placeholder={isPercentage ? 'e.g. 20' : 'e.g. 50'}
            className={`fctl${errors.discountValue ? ' err' : ''}`}
            style={{ paddingLeft: 28 }}
            value={values.discountValue ?? ''}
            onChange={e => onChange('discountValue', e.target.value)}
          />
        </div>
        {errors.discountValue
          ? <span className="ferr show">{errors.discountValue}</span>
          : isPercentage
            ? <span className="fhint">1–100%</span>
            : <span className="fhint">Fixed amount in ₹ (min 1)</span>}
      </div>

      {/* Min Booking Amount */}
      <div className="form-group">
        <label className="flabel">
          Minimum Booking Amount (₹) <span style={{ color: 'var(--red)' }}>*</span>
        </label>
        <div style={{ position: 'relative' }}>
          <span style={{
            position: 'absolute', left: 10, top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--muted)', fontSize: '.82rem', pointerEvents: 'none',
          }}>₹</span>
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="e.g. 400"
            className={`fctl${errors.minBookingAmount ? ' err' : ''}`}
            style={{ paddingLeft: 28 }}
            value={values.minBookingAmount ?? ''}
            onChange={e => onChange('minBookingAmount', e.target.value)}
          />
        </div>
        {errors.minBookingAmount
          ? <span className="ferr show">{errors.minBookingAmount}</span>
          : <span className="fhint">0 = no minimum</span>}
      </div>

      {/* Max Discount Amount — only relevant for PERCENTAGE */}
      {isPercentage && (
        <div className="form-group">
          <label className="flabel">Max Discount Amount (₹)</label>
          <div style={{ position: 'relative' }}>
            <span style={{
              position: 'absolute', left: 10, top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--muted)', fontSize: '.82rem', pointerEvents: 'none',
            }}>₹</span>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="e.g. 200"
              className={`fctl${errors.maxDiscountAmount ? ' err' : ''}`}
              style={{ paddingLeft: 28 }}
              value={values.maxDiscountAmount ?? ''}
              onChange={e => onChange('maxDiscountAmount', e.target.value)}
            />
          </div>
          {errors.maxDiscountAmount
            ? <span className="ferr show">{errors.maxDiscountAmount}</span>
            : <span className="fhint">0 = no cap on discount</span>}
        </div>
      )}

      {/* Usage Limit */}
      <div className="form-group">
        <label className="flabel">
          Usage Limit <span style={{ color: 'var(--red)' }}>*</span>
        </label>
        <input
          type="number"
          min="1"
          placeholder="e.g. 100"
          className={`fctl${errors.usageLimit ? ' err' : ''}`}
          value={values.usageLimit ?? ''}
          onChange={e => onChange('usageLimit', e.target.value)}
        />
        {errors.usageLimit
          ? <span className="ferr show">{errors.usageLimit}</span>
          : <span className="fhint">Total number of times this coupon can be used</span>}
      </div>

      {/* Expiry Date */}
      <div className="form-group">
        <label className="flabel">
          Expiry Date <span style={{ color: 'var(--red)' }}>*</span>
        </label>
        <input
          type="date"
          min={today}
          className={`fctl${errors.expiryDate ? ' err' : ''}`}
          value={values.expiryDate ?? ''}
          onChange={e => onChange('expiryDate', e.target.value)}
        />
        {errors.expiryDate
          ? <span className="ferr show">{errors.expiryDate}</span>
          : <span className="fhint">Must be a future date</span>}
      </div>

    </div>
  )
}