const LANGUAGES   = ['Tamil', 'English', 'Hindi', 'Telugu', 'Malayalam', 'Kannada']
const AGE_RATINGS = ['U', 'UA', 'A', 'ADULT']
const STATUSES    = ['NOW_SHOWING', 'UPCOMING', 'ENDED']

export default function MovieForm({ values, onChange, errors = {}, isEdit = false }) {
  function field(id) {
    return {
      value: values[id] ?? '',
      onChange: e => onChange(id, e.target.value),
      className: `fctl${errors[id] ? ' err' : ''}`,
    }
  }

  return (
    <div className="form-grid">

      {/* Movie Name — full width */}
      <div className="form-group full">
        <label className="flabel">
          Movie Name <span className="req">*</span>
        </label>
        <input {...field('movieName')} placeholder="e.g. Inception" />
        {errors.movieName && <span className="ferr show">{errors.movieName}</span>}
      </div>

      {/* Language */}
      <div className="form-group">
        <label className="flabel">
          Language <span className="req">*</span>
        </label>
        <select {...field('language')}>
          <option value="" disabled>— Select —</option>
          {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        {errors.language && <span className="ferr show">{errors.language}</span>}
      </div>

      {/* Genre */}
      <div className="form-group">
        <label className="flabel">
          Genre <span className="req">*</span>
        </label>
        <input {...field('genre')} placeholder="e.g. Action/Thriller" />
        {errors.genre && <span className="ferr show">{errors.genre}</span>}
      </div>

      {/* Duration */}
      <div className="form-group">
        <label className="flabel">
          Duration (mins) <span className="req">*</span>
        </label>
        <input
          type="number"
          min="1"
          placeholder="e.g. 148"
          value={values.durationMinutes ?? ''}
          onChange={e => onChange('durationMinutes', e.target.value)}
          className={`fctl${errors.durationMinutes ? ' err' : ''}`}
        />
        {errors.durationMinutes && <span className="ferr show">{errors.durationMinutes}</span>}
      </div>

      {/* Rating — OPTIONAL */}
      <div className="form-group">
        <label className="flabel">Rating (1–10)</label>
        <input
          type="number"
          min="1"
          max="10"
          step="0.1"
          placeholder="e.g. 8.5"
          value={values.rating ?? ''}
          onChange={e => onChange('rating', e.target.value)}
          className={`fctl${errors.rating ? ' err' : ''}`}
        />
        {errors.rating
          ? <span className="ferr show">{errors.rating}</span>
          : <span className="fhint">Optional</span>
        }
      </div>

      {/* Age Rating */}
      <div className="form-group">
        <label className="flabel">
          Age Rating <span className="req">*</span>
        </label>
        <select {...field('ageRating')}>
          <option value="" disabled>— Select —</option>
          {AGE_RATINGS.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        {errors.ageRating && <span className="ferr show">{errors.ageRating}</span>}
      </div>

      {/* Status */}
      <div className="form-group">
        <label className="flabel">
          Status <span className="req">*</span>
        </label>
        <select {...field('status')}>
          <option value="" disabled>— Select —</option>
          {STATUSES.map(s => (
            <option key={s} value={s}>
              {s === 'NOW_SHOWING' ? 'Now Showing' : s === 'UPCOMING' ? 'Upcoming' : 'Ended'}
            </option>
          ))}
        </select>
        {errors.status && <span className="ferr show">{errors.status}</span>}
      </div>

      {/* Banner URL */}
      <div className="form-group full">
        <label className="flabel">
          Banner URL <span className="req">*</span>
        </label>
        <input {...field('bannerUrl')} placeholder="https://…/banner.jpg" />
        {errors.bannerUrl
          ? <span className="ferr show">{errors.bannerUrl}</span>
          : <span className="fhint">Used as background on movie details page</span>
        }
      </div>

      {/* Poster URL */}
      <div className="form-group full">
        <label className="flabel">
          Poster URL <span className="req">*</span>
        </label>
        <input {...field('posterUrl')} placeholder="https://…/poster.jpg" />
        {errors.posterUrl && <span className="ferr show">{errors.posterUrl}</span>}
      </div>

      {/* Trailer URL */}
      <div className="form-group full">
        <label className="flabel">
          Trailer URL <span className="req">*</span>
        </label>
        <input {...field('trailerUrl')} placeholder="https://youtube.com/…" />
        {errors.trailerUrl && <span className="ferr show">{errors.trailerUrl}</span>}
      </div>

      {/* Description */}
      <div className="form-group full">
        <label className="flabel">
          Description <span className="req">*</span>
        </label>
        <textarea
          className={`fctl${errors.description ? ' err' : ''}`}
          rows={3}
          placeholder="Short synopsis…"
          value={values.description ?? ''}
          onChange={e => onChange('description', e.target.value)}
          style={{ resize: 'vertical', minHeight: 72 }}
        />
        {errors.description && <span className="ferr show">{errors.description}</span>}
      </div>

    </div>
  )
}