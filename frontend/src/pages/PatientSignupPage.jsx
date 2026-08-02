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
  map: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
      <circle cx="12" cy="10" r="3"/>
    </svg>
  ),
  lock: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
    </svg>
  ),
}

const panelFeatures = [
  {
    icon: '🏥',
    color: '#00d4ff',
    title: 'Book Instantly',
    desc: 'Find and book appointments in under 3 minutes.',
  },
  {
    icon: '🤖',
    color: '#06ffa5',
    title: 'AI Doctor Matching',
    desc: 'Get matched to the right specialist for your needs.',
  },
  {
    icon: '📋',
    color: '#7c3aed',
    title: 'Pre-Visit Prep',
    desc: 'Submit info so your doctor is ready before you arrive.',
  },
  {
    icon: '🔔',
    color: '#fbbf24',
    title: 'Smart Reminders',
    desc: 'Never miss an appointment with automated alerts.',
  },
]

const INITIAL_FORM = {
  name: '', phone: '', email: '', cnic: '', gender: '', address: '', password: '', confirmPassword: ''
}

const PatientSignupPage = ({ navigate }) => {
  const [form, setForm] = useState(INITIAL_FORM)
  const [errors, setErrors] = useState({})
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleChange = (field) => (e) => {
    let value = e.target.value

    // Auto-format CNIC: XXXXX-XXXXXXX-X
    if (field === 'cnic') {
      value = value.replace(/\D/g, '')
      if (value.length > 5 && value.length <= 12) value = value.slice(0, 5) + '-' + value.slice(5)
      if (value.length > 13) value = value.slice(0, 13) + '-' + value.slice(13, 14)
      value = value.slice(0, 15)
    }

    // Phone formatting: keep only digits and +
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

    if (!form.address.trim()) e.address = 'Address is required'
    else if (form.address.trim().length < 10) e.address = 'Please enter a complete address'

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
      const response = await fetch(`${apiUrl}/patient/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          email: form.email,
          cnic: form.cnic,
          gender: form.gender,
          address: form.address,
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
          headline={<>Welcome to <span className="gradient-text">MediCare</span>!</>}
          sub="Your patient account is ready. Start booking with top specialists today."
          features={panelFeatures}
        >
          <AuthLogo onClick={() => navigate('home')} />
        </AuthPanel>
        <div className="auth-page__form-panel">
          <div className="auth-page__form-wrap">
            <SuccessScreen
              title="Account Created! 🎉"
              description={`Welcome, ${form.name.split(' ')[0]}! Your patient account has been created successfully. You can now log in to access your portal.`}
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
        headline={<>Join <span className="gradient-text">MediCare</span> as a Patient</>}
        sub="Create your free account and get matched with the best specialists in minutes. Your health journey starts here."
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
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              Patient Registration
            </div>
            <h1 className="auth-form__title">Create Patient Account</h1>
            <p className="auth-form__subtitle">
              Already registered?{' '}
              <span onClick={() => navigate('login')} role="link" tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate('login')}>
                Sign in here
              </span>
            </p>
          </div>

          {/* Form */}
          <form className="auth-form__body" onSubmit={handleSubmit} noValidate aria-label="Patient signup form">
            {errors.general && (
              <div className="auth-form__error" style={{ color: 'var(--color-error)', marginBottom: '1rem', padding: '0.75rem', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-error)' }}>
                {errors.general}
              </div>
            )}

            {/* Name */}
            <InputField
              id="patient-name"
              label="Full Name"
              placeholder="e.g. John Ahmed"
              icon={ICONS.user}
              value={form.name}
              onChange={handleChange('name')}
              error={errors.name}
              required
            />

            {/* Phone & Email Row */}
            <div className="auth-form__row">
              <InputField
                id="patient-phone"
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
                id="patient-email"
                label="Email Address"
                type="email"
                placeholder="you@example.com"
                icon={ICONS.email}
                value={form.email}
                onChange={handleChange('email')}
                error={errors.email}
                required
              />
            </div>

            {/* Gender Select Dropdown */}
            <div className="auth-form__group">
              <label className="auth-form__label" htmlFor="patient-gender">
                Gender <span aria-hidden="true">*</span>
              </label>
              <div className="auth-form__input-wrap">
                <span className="auth-form__input-icon" aria-hidden="true">👤</span>
                <select
                  id="patient-gender"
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
              id="patient-cnic"
              label="CNIC Number"
              placeholder="XXXXX-XXXXXXX-X"
              icon={ICONS.id}
              value={form.cnic}
              onChange={handleChange('cnic')}
              error={errors.cnic}
              required
            />

            {/* Address */}
            <div className="auth-form__group">
              <label className="auth-form__label" htmlFor="patient-address">
                Home Address <span aria-hidden="true">*</span>
              </label>
              <div className="auth-form__input-wrap">
                <span className="auth-form__input-icon" aria-hidden="true">{ICONS.map}</span>
                <textarea
                  id="patient-address"
                  placeholder="House #, Street, City, Province"
                  value={form.address}
                  onChange={handleChange('address')}
                  className={`auth-form__input auth-form__textarea ${errors.address ? 'auth-form__input--error' : ''}`}
                  rows={2}
                  aria-describedby={errors.address ? 'patient-address-error' : undefined}
                  aria-invalid={!!errors.address}
                  style={{ paddingTop: '0.75rem', resize: 'vertical', minHeight: '70px' }}
                />
              </div>
              {errors.address && (
                <p className="auth-form__error" id="patient-address-error" role="alert">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
                  </svg>
                  {errors.address}
                </p>
              )}
            </div>

            {/* Password Row */}
            <div className="auth-form__row">
              <InputField
                id="patient-password"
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
                id="patient-confirm-password"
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
              id="patient-terms"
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
              id="patient-signup-submit-btn"
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="auth-form__spinner" aria-hidden="true"></span>
                  Creating Account…
                </>
              ) : (
                <>
                  Create Patient Account
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </>
              )}
            </button>

            {/* Switch to Doctor */}
            <p style={{ textAlign: 'center', fontSize: '0.82rem', color: 'var(--color-text-muted)' }}>
              Are you a doctor?{' '}
              <span
                onClick={() => navigate('doctor-signup')}
                role="link"
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && navigate('doctor-signup')}
                style={{ color: 'var(--color-primary)', fontWeight: 600, cursor: 'pointer' }}
              >
                Register as Doctor →
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  )
}

export default PatientSignupPage
