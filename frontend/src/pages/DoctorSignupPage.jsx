import React, { useState } from 'react'
import { AuthLogo, AuthPanel, InputField, PasswordStrength, TermsCheckbox, SuccessScreen } from './AuthComponents'

/* SVG Icons */
const ICONS = {
  user: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  phone: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.4 2 2 0 0 1 3.6 1.21h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L7.91 9A16 16 0 0 0 15 16.09l1.15-.94a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
    </svg>
  ),
  email: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
      <polyline points="22,6 12,13 2,6"/>
    </svg>
  ),
  id: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="5" width="20" height="14" rx="2"/>
      <path d="M16 10h2M16 14h2M6 10h6M6 14h4"/>
    </svg>
  ),
  graduation: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 10v6M2 10l10-5 10 5-10 5z"/>
      <path d="M6 12v5c3 3 9 3 12 0v-5"/>
    </svg>
  ),
  briefcase: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="2" y="7" width="20" height="14" rx="2"/>
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
    </svg>
  ),
  stethoscope: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6 6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3"/>
      <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4"/>
      <circle cx="20" cy="10" r="2"/>
    </svg>
  ),
  lock: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  ),
}

const SPECIALIZATIONS = [
  'General Practitioner', 'Cardiologist', 'Neurologist', 'Pediatrician',
  'Orthopedic Surgeon', 'Dermatologist', 'Psychiatrist', 'Oncologist',
  'Gynecologist', 'Ophthalmologist', 'ENT Specialist', 'Urologist',
  'Gastroenterologist', 'Endocrinologist', 'Pulmonologist', 'Radiologist',
  'Anesthesiologist', 'Emergency Medicine', 'Pathologist', 'Other',
]

const QUALIFICATIONS = [
  'MBBS', 'MD', 'MS', 'FCPS', 'MRCP', 'FRCS', 'PhD (Medicine)',
  'DNB', 'DM', 'MCh', 'DO', 'BDS', 'MDS', 'Other',
]

const panelFeatures = [
  {
    icon: '🩺',
    color: '#00d4ff',
    title: 'Manage Your Practice',
    desc: 'View all patient bookings and pre-visit info in one place.',
  },
  {
    icon: '📊',
    color: '#7c3aed',
    title: 'Live Dashboard',
    desc: 'Real-time queue management with patient insights.',
  },
  {
    icon: '🤝',
    color: '#06ffa5',
    title: 'Smart Referrals',
    desc: 'Collaborate with specialists and refer patients easily.',
  },
  {
    icon: '💰',
    color: '#fbbf24',
    title: 'Revenue Tracking',
    desc: 'Monitor earnings, consultations, and analytics.',
  },
]

const INITIAL_FORM = {
  name: '', phone: '', email: '', cnic: '', gender: '',
  qualification: '', specialization: '', experience: '',
  licenseNo: '', hospital: '', password: '', confirmPassword: '',
}

const DoctorSignupPage = ({ navigate }) => {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (field) => (e) => {
    let value = e.target.value

    if (field === 'cnic') {
      value = value.replace(/\D/g, '')
      if (value.length > 5 && value.length <= 12) value = value.slice(0, 5) + '-' + value.slice(5)
      if (value.length > 13) value = value.slice(0, 13) + '-' + value.slice(13, 14)
      value = value.slice(0, 15)
    }

    if (field === 'phone') {
      value = value.replace(/[^\d+\-\s]/g, '').slice(0, 15)
    }

    setForm(prev => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const validate = () => {
    const e = {}

    if (!form.name.trim()) e.name = 'Full name is required'
    else if (form.name.trim().length < 3) e.name = 'Name must be at least 3 characters'

    if (!form.phone.trim()) e.phone = 'Phone number is required'
    else if (!/^[\d\+][\d\s\-]{9,}$/.test(form.phone)) e.phone = 'Enter a valid phone number'

    if (!form.email.trim()) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email address'

    if (!form.gender) e.gender = 'Gender is required'

    if (!form.cnic.trim()) e.cnic = 'CNIC is required'
    else if (form.cnic.replace(/\D/g, '').length !== 13) e.cnic = 'CNIC must be exactly 13 digits'

    if (!form.qualification) e.qualification = 'Please select your qualification'
    if (!form.specialization) e.specialization = 'Please select your specialization'

    if (!form.licenseNo.trim()) e.licenseNo = 'Medical license number is required'

    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 8) e.password = 'Password must be at least 8 characters'

    if (!form.confirmPassword) e.confirmPassword = 'Please confirm your password'
    else if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match'

    if (!agreed) e.terms = 'You must agree to the terms'
    return e
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'
      const response = await fetch(`${apiUrl}/doctor/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          cnic: form.cnic,
          gender: form.gender,
          qualification: form.qualification,
          specialization: form.specialization,
          experience: form.experience || '1 Year',
          licenseNo: form.licenseNo,
          hospital: form.hospital || 'MediCare Hospital',
          password: form.password
        })
      })
      const data = await response.json()
      if (response.ok && data.success) {
        setLoading(false)
        setSuccess(true)
      } else {
        setErrors({ general: data.message || 'Registration failed. Please try again.' })
        setLoading(false)
      }
    } catch (err) {
      console.error(err)
      setErrors({ general: 'Unable to connect to server. Please try again.' })
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="auth-page" role="main">
        <AuthPanel
          headline={<>Welcome, <span className="gradient-text">Dr. {form.name.split(' ').slice(-1)[0]}</span>!</>}
          sub="Your doctor profile is ready. You can now log in to access your portal."
          features={panelFeatures}
        >
          <AuthLogo onClick={() => navigate('home')} />
        </AuthPanel>
        <div className="auth-page__form-panel">
          <div className="auth-page__form-wrap">
            <SuccessScreen
              title="Account Created! 🎉"
              description={`Thank you, Dr. ${form.name.split(' ')[0]}! Your profile has been created successfully. You can now log in.`}
              onAction={() => navigate('login')}
              actionLabel="Log In Now →"
            />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page" role="main">
      {/* Left Panel */}
      <AuthPanel
        headline={<>Join <span className="gradient-text">MediCare</span> as a Doctor</>}
        sub="Create your professional profile and connect with patients in need. Streamline your practice."
        features={panelFeatures}
      >
        <AuthLogo onClick={() => navigate('home')} />
      </AuthPanel>

      {/* Right Form Panel */}
      <div className="auth-page__form-panel">
        <div className="auth-page__form-wrap">

          {/* Back */}
          <button className="auth-form__back" onClick={() => navigate('login')} aria-label="Back to login">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Back to Login
          </button>

          {/* Header */}
          <div className="auth-form__header">
            <div className="badge badge-accent" style={{ marginBottom: '1rem', display: 'inline-flex' }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
              Doctor Registration
            </div>
            <h1 className="auth-form__title">Create Doctor Account</h1>
            <p className="auth-form__subtitle">
              Already registered?{' '}
              <span onClick={() => navigate('login')} role="link" tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate('login')}>
                Sign in here
              </span>
            </p>
          </div>

          {/* Form */}
          <form className="auth-form__body" onSubmit={handleSubmit} noValidate aria-label="Doctor signup form">
            {errors.general && (
              <div className="auth-form__error" style={{ color: 'var(--color-error)', marginBottom: '1rem', padding: '0.75rem', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-error)' }}>
                {errors.general}
              </div>
            )}

            {/* ─── Section: Personal Info ─── */}
            <div className="auth-form__section-label">
              <span>Personal Information</span>
            </div>

            {/* Name */}
            <InputField
              id="doctor-name"
              label="Full Name"
              placeholder="Dr. First Last"
              icon={ICONS.user}
              value={form.name}
              onChange={handleChange('name')}
              error={errors.name}
              required
            />

            {/* Phone & Email */}
            <div className="auth-form__row">
              <InputField
                id="doctor-phone"
                label="Phone Number"
                type="tel"
                placeholder="+92 300 0000000"
                icon={ICONS.phone}
                value={form.phone}
                onChange={handleChange('phone')}
                error={errors.phone}
                required
              />
              <InputField
                id="doctor-email"
                label="Email Address"
                type="email"
                placeholder="doctor@hospital.com"
                icon={ICONS.email}
                value={form.email}
                onChange={handleChange('email')}
                error={errors.email}
                required
              />
            </div>

            {/* Gender Select Dropdown */}
            <div className="auth-form__group">
              <label className="auth-form__label" htmlFor="doctor-gender">
                Gender <span aria-hidden="true">*</span>
              </label>
              <div className="auth-form__input-wrap">
                <span className="auth-form__input-icon" aria-hidden="true">👤</span>
                <select
                  id="doctor-gender"
                  value={form.gender}
                  onChange={handleChange('gender')}
                  className={`auth-form__input auth-form__select ${errors.gender ? 'auth-form__input--error' : ''}`}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              {errors.gender && (
                <p className="auth-form__error" role="alert">
                  {errors.gender}
                </p>
              )}
            </div>

            {/* CNIC */}
            <InputField
              id="doctor-cnic"
              label="CNIC Number"
              placeholder="XXXXX-XXXXXXX-X"
              icon={ICONS.id}
              value={form.cnic}
              onChange={handleChange('cnic')}
              error={errors.cnic}
              required
            />

            {/* ─── Section: Professional Info ─── */}
            <div className="auth-form__section-label" style={{ marginTop: '0.5rem' }}>
              <span>Professional Details</span>
            </div>

            {/* Qualification & Specialization */}
            <div className="auth-form__row">
              {/* Qualification Dropdown */}
              <div className="auth-form__group">
                <label className="auth-form__label" htmlFor="doctor-qualification">
                  Qualification <span aria-hidden="true">*</span>
                </label>
                <div className="auth-form__input-wrap">
                  <span className="auth-form__input-icon" aria-hidden="true">{ICONS.graduation}</span>
                  <select
                    id="doctor-qualification"
                    value={form.qualification}
                    onChange={handleChange('qualification')}
                    className={`auth-form__input auth-form__select ${errors.qualification ? 'auth-form__input--error' : ''}`}
                    aria-describedby={errors.qualification ? 'doctor-qualification-error' : undefined}
                    aria-invalid={!!errors.qualification}
                  >
                    <option value="">Select qualification</option>
                    {QUALIFICATIONS.map(q => (
                      <option key={q} value={q}>{q}</option>
                    ))}
                  </select>
                </div>
                {errors.qualification && (
                  <p className="auth-form__error" id="doctor-qualification-error" role="alert">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                    </svg>
                    {errors.qualification}
                  </p>
                )}
              </div>

              {/* Specialization Dropdown */}
              <div className="auth-form__group">
                <label className="auth-form__label" htmlFor="doctor-specialization">
                  Specialization <span aria-hidden="true">*</span>
                </label>
                <div className="auth-form__input-wrap">
                  <span className="auth-form__input-icon" aria-hidden="true">{ICONS.stethoscope}</span>
                  <select
                    id="doctor-specialization"
                    value={form.specialization}
                    onChange={handleChange('specialization')}
                    className={`auth-form__input auth-form__select ${errors.specialization ? 'auth-form__input--error' : ''}`}
                    aria-describedby={errors.specialization ? 'doctor-specialization-error' : undefined}
                    aria-invalid={!!errors.specialization}
                  >
                    <option value="">Select specialization</option>
                    {SPECIALIZATIONS.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                {errors.specialization && (
                  <p className="auth-form__error" id="doctor-specialization-error" role="alert">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                    </svg>
                    {errors.specialization}
                  </p>
                )}
              </div>
            </div>

            {/* License & Hospital */}
            <div className="auth-form__row">
              <InputField
                id="doctor-license"
                label="Medical License No."
                placeholder="e.g. PMDC-12345"
                icon={ICONS.briefcase}
                value={form.licenseNo}
                onChange={handleChange('licenseNo')}
                error={errors.licenseNo}
                required
              />
              <InputField
                id="doctor-hospital"
                label="Hospital / Clinic"
                placeholder="e.g. City Hospital"
                icon={ICONS.briefcase}
                value={form.hospital}
                onChange={handleChange('hospital')}
                error={errors.hospital}
              />
            </div>

            {/* ─── Section: Security ─── */}
            <div className="auth-form__section-label" style={{ marginTop: '0.5rem' }}>
              <span>Account Security</span>
            </div>

            {/* Password Row */}
            <div className="auth-form__row">
              <InputField
                id="doctor-password"
                label="Password"
                type="password"
                placeholder="Min. 8 characters"
                icon={ICONS.lock}
                value={form.password}
                onChange={handleChange('password')}
                error={errors.password}
                required
              />
              <InputField
                id="doctor-confirm-password"
                label="Confirm Password"
                type="password"
                placeholder="Repeat password"
                icon={ICONS.lock}
                value={form.confirmPassword}
                onChange={handleChange('confirmPassword')}
                error={errors.confirmPassword}
                required
              />
            </div>

            {/* Strength Meter */}
            <PasswordStrength password={form.password} />

            {/* Terms */}
            <TermsCheckbox
              id="doctor-terms"
              checked={agreed}
              onToggle={() => { setAgreed(!agreed); if (errors.terms) setErrors(p => ({ ...p, terms: '' })) }}
            />
            {errors.terms && (
              <p className="auth-form__error" role="alert">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                </svg>
                {errors.terms}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary auth-form__submit"
              id="doctor-signup-submit-btn"
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="auth-form__spinner" aria-hidden="true"></span>
                  Submitting Application…
                </>
              ) : (
                <>
                  Register as Doctor
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </>
              )}
            </button>

            {/* Switch to Patient */}
            <p style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
              Are you a patient?{' '}
              <span
                onClick={() => navigate('patient-signup')}
                role="link"
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && navigate('patient-signup')}
                style={{ color: 'var(--color-primary)', fontWeight: 600, cursor: 'pointer' }}
              >
                Register as Patient →
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default DoctorSignupPage
