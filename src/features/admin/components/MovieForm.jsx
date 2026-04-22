const LANGUAGES   = ['Tamil', 'English', 'Hindi', 'Telugu', 'Malayalam', 'Kannada']
const AGE_RATINGS = ['U', 'UA', 'A', 'ADULT']
const STATUSES    = ['NOW_SHOWING', 'UPCOMING', 'ENDED']   // must match backend enum exactly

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
        <label className="flabel">Movie Name</label>
        <input {...field('movieName')} placeholder="e.g. Inception" />
        {errors.movieName && <span className="ferr show">{errors.movieName}</span>}
      </div>

      {/* Language */}
      <div className="form-group">
        <label className="flabel">Language</label>
        <select {...field('language')}>
          <option value="">— Select —</option>
          {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
        {errors.language && <span className="ferr show">{errors.language}</span>}
      </div>

      {/* Genre */}
      <div className="form-group">
        <label className="flabel">Genre</label>
        <input {...field('genre')} placeholder="e.g. Action/Thriller" />
        {errors.genre && <span className="ferr show">{errors.genre}</span>}
      </div>

      {/* Duration */}
      <div className="form-group">
        <label className="flabel">Duration (mins)</label>
        <input
          type="number" min="1"
          placeholder="e.g. 148"
          value={values.durationMinutes ?? ''}
          onChange={e => onChange('durationMinutes', e.target.value)}
          className={`fctl${errors.durationMinutes ? ' err' : ''}`}
        />
        {errors.durationMinutes && <span className="ferr show">{errors.durationMinutes}</span>}
      </div>

      {/* Rating */}
      <div className="form-group">
        <label className="flabel">Rating (1–10)</label>
        <input
          type="number" min="1" max="10" step="0.1"
          placeholder="e.g. 8.5"
          value={values.rating ?? ''}
          onChange={e => onChange('rating', e.target.value)}
          className={`fctl${errors.rating ? ' err' : ''}`}
        />
        {errors.rating && <span className="ferr show">{errors.rating}</span>}
        <span className="fhint">Optional</span>
      </div>

      {/* Age Rating */}
      <div className="form-group">
        <label className="flabel">Age Rating</label>
        <select {...field('ageRating')}>
          <option value="">— Select —</option>
          {AGE_RATINGS.map(a => <option key={a} value={a}>{a}</option>)}
        </select>
        {errors.ageRating && <span className="ferr show">{errors.ageRating}</span>}
      </div>

      {/* Status */}
      <div className="form-group">
        <label className="flabel">Status</label>
        <select {...field('status')}>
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
        <label className="flabel">Banner URL</label>
        <input {...field('bannerUrl')} placeholder="https://…/banner.jpg" />
        <span className="fhint">Optional — used as background on movie details page</span>
      </div>

      {/* Poster URL */}
      <div className="form-group full">
        <label className="flabel">Poster URL</label>
        <input {...field('posterUrl')} placeholder="https://…/poster.jpg" />
        <span className="fhint">Optional</span>
      </div>

      {/* Trailer URL */}
      <div className="form-group full">
        <label className="flabel">Trailer URL</label>
        <input {...field('trailerUrl')} placeholder="https://youtube.com/…" />
        <span className="fhint">Optional</span>
      </div>

      {/* Description */}
      <div className="form-group full">
        <label className="flabel">Description</label>
        <textarea
          className={`fctl${errors.description ? ' err' : ''}`}
          rows={3}
          placeholder="Short synopsis…"
          value={values.description ?? ''}
          onChange={e => onChange('description', e.target.value)}
          style={{ resize: 'vertical', minHeight: 72 }}
        />
      </div>

    </div>
  )
}