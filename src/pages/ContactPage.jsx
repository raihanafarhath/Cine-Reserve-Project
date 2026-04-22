import { useState, useRef } from 'react'

export default function ContactPage() {
  const [fields, setFields] = useState({ name: '', email: '', subject: '', message: '' })
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const successTimer = useRef(null)

  const validators = {
    name:    v => v.trim().length >= 2,
    email:   v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
    subject: v => v.trim().length > 0,
    message: v => v.trim().length >= 10,
  }

  const errorMessages = {
    name:    'Please enter your name.',
    email:   'Please enter a valid email.',
    subject: 'Please enter a subject.',
    message: 'Message must be at least 10 characters.',
  }

  const validate = (name, value) => validators[name](value)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFields(prev => ({ ...prev, [name]: value }))
    // Clear error live once field becomes valid
    if (touched[name] && validate(name, value)) {
      setErrors(prev => ({ ...prev, [name]: false }))
    }
  }

  const handleBlur = (e) => {
    const { name, value } = e.target
    setTouched(prev => ({ ...prev, [name]: true }))
    setErrors(prev => ({ ...prev, [name]: !validate(name, value) }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const newErrors = {}
    let valid = true
    Object.keys(validators).forEach(name => {
      if (!validate(name, fields[name])) {
        newErrors[name] = true
        valid = false
      } else {
        newErrors[name] = false
      }
    })
    setErrors(newErrors)
    setTouched({ name: true, email: true, subject: true, message: true })
    if (!valid) return

    setSubmitted(true)
    setFields({ name: '', email: '', subject: '', message: '' })
    setTouched({})
    setErrors({})
    if (successTimer.current) clearTimeout(successTimer.current)
    successTimer.current = setTimeout(() => setSubmitted(false), 5000)
  }

  const inputClass = (name) => {
    if (!touched[name]) return 'simple-input'
    return `simple-input ${errors[name] ? 'is-invalid' : 'is-valid'}`
  }

  return (
    <>
      {/* PAGE TOP BANNER */}
      <div className="page-top">
        <div className="container">
          <h2>Contact Us</h2>
          <p>Have a question? We are here to help.</p>
        </div>
      </div>

      {/* CONTENT */}
      <div className="container mt-4 mb-5">
        <div className="row g-4">

          {/* Info Card */}
          <div className="col-md-4">
            <div className="contact-info-card">
              <div className="contact-info-title">Reach Us At</div>

              <div className="contact-info-item">
                <div className="contact-info-icon"><i className="bi bi-geo-alt-fill"></i></div>
                <div>
                  <div className="contact-info-label">Address</div>
                  <p className="contact-info-value">123, Anna Salai, Chennai,<br />Tamil Nadu — 600002</p>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon"><i className="bi bi-telephone-fill"></i></div>
                <div>
                  <div className="contact-info-label">Phone</div>
                  <p className="contact-info-value">+91 98765 43210</p>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon"><i className="bi bi-envelope-fill"></i></div>
                <div>
                  <div className="contact-info-label">Email</div>
                  <p className="contact-info-value">support@cinereserve.com</p>
                </div>
              </div>

              <div className="contact-info-item">
                <div className="contact-info-icon"><i className="bi bi-clock-fill"></i></div>
                <div>
                  <div className="contact-info-label">Working Hours</div>
                  <p className="contact-info-value">Monday to Saturday<br />9:00 AM – 6:00 PM</p>
                </div>
              </div>
            </div>
          </div>

          {/* Form Card */}
          <div className="col-md-8">
            <div className="form-card">
              <div className="form-card-title">
                <i className="bi bi-chat-dots me-2" style={{ color: '#1b2a4a' }}></i>Send a Message
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="row g-3 mb-3">

                  {/* Name */}
                  <div className="col-sm-6">
                    <label className="form-label">
                      Your Name <span style={{ color: '#dc3545' }}>*</span>
                    </label>
                    <div className="input-wrap">
                      <input
                        type="text"
                        name="name"
                        className={inputClass('name')}
                        placeholder="Full name"
                        value={fields.name}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        autoComplete="off"
                      />
                      <i className="bi bi-person field-icon"></i>
                      {touched.name && !errors.name && (
                        <i className="bi bi-check-circle-fill valid-check" style={{ display: 'block' }}></i>
                      )}
                    </div>
                    {touched.name && errors.name && (
                      <div className="invalid-msg show">
                        <i className="bi bi-exclamation-circle"></i> {errorMessages.name}
                      </div>
                    )}
                  </div>

                  {/* Email */}
                  <div className="col-sm-6">
                    <label className="form-label">
                      Your Email <span style={{ color: '#dc3545' }}>*</span>
                    </label>
                    <div className="input-wrap">
                      <input
                        type="email"
                        name="email"
                        className={inputClass('email')}
                        placeholder="you@email.com"
                        value={fields.email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        autoComplete="off"
                      />
                      <i className="bi bi-envelope field-icon"></i>
                      {touched.email && !errors.email && (
                        <i className="bi bi-check-circle-fill valid-check" style={{ display: 'block' }}></i>
                      )}
                    </div>
                    {touched.email && errors.email && (
                      <div className="invalid-msg show">
                        <i className="bi bi-exclamation-circle"></i> {errorMessages.email}
                      </div>
                    )}
                  </div>
                </div>

                {/* Subject */}
                <div className="mb-3">
                  <label className="form-label">
                    Subject <span style={{ color: '#dc3545' }}>*</span>
                  </label>
                  <div className="input-wrap">
                    <input
                      type="text"
                      name="subject"
                      className={inputClass('subject')}
                      placeholder="What is this about?"
                      value={fields.subject}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    <i className="bi bi-tag field-icon"></i>
                    {touched.subject && !errors.subject && (
                      <i className="bi bi-check-circle-fill valid-check" style={{ display: 'block' }}></i>
                    )}
                  </div>
                  {touched.subject && errors.subject && (
                    <div className="invalid-msg show">
                      <i className="bi bi-exclamation-circle"></i> {errorMessages.subject}
                    </div>
                  )}
                </div>

                {/* Message */}
                <div className="mb-4">
                  <label className="form-label">
                    Message <span style={{ color: '#dc3545' }}>*</span>
                  </label>
                  <div className="input-wrap">
                    <textarea
                      name="message"
                      className={`${inputClass('message')} simple-textarea`}
                      rows={4}
                      placeholder="Type your message..."
                      value={fields.message}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    <i className="bi bi-chat-left-text field-icon" style={{ top: '13px', transform: 'none' }}></i>
                    {touched.message && !errors.message && (
                      <i className="bi bi-check-circle-fill valid-check" style={{ display: 'block', top: '13px', transform: 'none' }}></i>
                    )}
                  </div>
                  {touched.message && errors.message && (
                    <div className="invalid-msg show">
                      <i className="bi bi-exclamation-circle"></i> {errorMessages.message}
                    </div>
                  )}
                </div>

                <button type="submit" className="btn btn-warning submit-btn">
                  <i className="bi bi-send-fill me-2"></i>Send Message
                </button>

                {submitted && (
                  <div id="successMsg" className="show" style={{
                    display: 'flex',
                    background: '#e8f5e9',
                    border: '1px solid #28a745',
                    borderRadius: '8px',
                    padding: '12px 16px',
                    color: '#1a5c2a',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    marginTop: '16px',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <i className="bi bi-check-circle-fill" style={{ fontSize: '1.1rem', color: '#28a745' }}></i>
                    Your message has been sent! We'll get back to you within 24 hours.
                  </div>
                )}
              </form>
            </div>
          </div>

        </div>
      </div>
    </>
  )
}