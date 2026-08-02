import React, { useState } from 'react'
import { AuthLogo, AuthPanel, InputField } from './AuthComponents'

const ICONS = {
  email: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
      <polyline points="22,6 12,13 2,6"/>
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
    icon: '⚡',
    color: '#00d4ff',
    title: 'Instant Access',
    desc: 'Log in and manage your healthcare in seconds.',
  },
  {
    icon: '🔒',
    color: '#7c3aed',
    title: 'Secure & Private',
    desc: 'Your data is encrypted with bank-level security.',
  },
  {
    icon: '📅',
    color: '#06ffa5',
    title: 'All in One Place',
    desc: 'Appointments, records, and doctors — one dashboard.',
  },
]

const LoginPage = ({ navigate }) => {
  const [role, setRole] = useState('patient') // 'patient' | 'doctor'
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const validate = () => {
    const e = {}
    if (!form.email) e.email = 'Email is required'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    else if (form.password.length < 6) e.password = 'Password must be at least 6 characters'
    return e
  }

  const handleChange = (field) => (e) => {
    setForm(prev => ({ ...prev, [field]: e.target.value }))
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setLoading(true)
    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000'
      const response = await fetch(`${apiUrl}/${role}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email, password: form.password })
      })
      const data = await response.json()
      if (response.ok && data.success) {
        localStorage.setItem('token', data.token)
        localStorage.setItem('role', role)
        localStorage.setItem('userEmail', form.email)
        setLoading(false)
        if (role === 'patient') {
          navigate('patient-dashboard')
        } else {
          navigate('doctor-dashboard')
        }
      } else {
        setErrors({ general: data.message || 'Login failed. Please check credentials.' })
        setLoading(false)
      }
    } catch (err) {
      console.error(err)
      setErrors({ general: 'Unable to connect to server. Please try again.' })
      setLoading(false)
    }
  }

  const signupPage = role === 'patient' ? 'patient-signup' : 'doctor-signup'

  return (
    <div className="auth-page" role="main">
      {/* Left Panel */}
      <AuthPanel
        headline={<>Welcome Back to <span className="gradient-text">MediCare</span></>}
        sub="Your intelligent healthcare partner. Access your appointments, medical history, and connected doctors — all in one place."
        features={panelFeatures}
      >
        <AuthLogo onClick={() => navigate('home')} />
      </AuthPanel>

      {/* Right Form Panel */}
      <div className="auth-page__form-panel">
        <div className="auth-page__form-wrap">

          {/* Back button */}
          <button className="auth-form__back" onClick={() => navigate('home')} aria-label="Back to home">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
            Back to Home
          </button>

          {/* Header */}
          <div className="auth-form__header">
            <h1 className="auth-form__title">Sign In</h1>
            <p className="auth-form__subtitle">
              Don't have an account?{' '}
              <span onClick={() => navigate(signupPage)} role="link" tabIndex={0} onKeyDown={e => e.key === 'Enter' && navigate(signupPage)}>
                Create one free
              </span>
            </p>
          </div>

          {/* Role Tabs */}
          <div className="auth-form__role-tabs" role="tablist" aria-label="Login as">
            <button
              id="tab-patient-login"
              role="tab"
              aria-selected={role === 'patient'}
              className={`auth-form__role-tab ${role === 'patient' ? 'auth-form__role-tab--active' : ''}`}
              onClick={() => { setRole('patient'); setErrors({}) }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                <circle cx="12" cy="7" r="4"/>
              </svg>
              Patient
            </button>
            <button
              id="tab-doctor-login"
              role="tab"
              aria-selected={role === 'doctor'}
              className={`auth-form__role-tab ${role === 'doctor' ? 'auth-form__role-tab--active' : ''}`}
              onClick={() => { setRole('doctor'); setErrors({}) }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
              </svg>
              Doctor
            </button>
          </div>

          {/* Form */}
          <form className="auth-form__body" onSubmit={handleSubmit} noValidate aria-label={`${role} login form`}>
            {errors.general && (
              <div className="auth-form__error" style={{ color: 'var(--color-error)', marginBottom: '1rem', padding: '0.75rem', borderRadius: '6px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid var(--color-error)' }}>
                {errors.general}
              </div>
            )}
            <InputField
              id="login-email"
              label="Email Address"
              type="email"
              placeholder="you@example.com"
              icon={ICONS.email}
              value={form.email}
              onChange={handleChange('email')}
              error={errors.email}
              required
            />

            <InputField
              id="login-password"
              label="Password"
              type="password"
              placeholder="Enter your password"
              icon={ICONS.lock}
              value={form.password}
              onChange={handleChange('password')}
              error={errors.password}
              required
            />

            {/* Forgot Password */}
            <div style={{ textAlign: 'right', marginTop: '-0.5rem' }}>
              <button
                type="button"
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-primary)', fontSize: '0.82rem', fontWeight: 600 }}
                id="forgot-password-btn"
                onClick={() => navigate('forgot-password')}
              >
                Forgot password?
              </button>
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="btn btn-primary auth-form__submit"
              id="login-submit-btn"
              disabled={loading}
              aria-busy={loading}
            >
              {loading ? (
                <>
                  <span className="auth-form__spinner" aria-hidden="true"></span>
                  Signing in…
                </>
              ) : (
                <>
                  Sign In as {role === 'patient' ? 'Patient' : 'Doctor'}
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                    <path d="M5 12h14M12 5l7 7-7 7"/>
                  </svg>
                </>
              )}
            </button>

            {/* Divider */}
            <div className="auth-form__divider">
              <div className="auth-form__divider-line"></div>
              <span className="auth-form__divider-text">New to MediCare?</span>
              <div className="auth-form__divider-line"></div>
            </div>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ width: '100%', justifyContent: 'center' }}
              id="go-to-signup-btn"
              onClick={() => navigate(signupPage)}
            >
              Create {role === 'patient' ? 'Patient' : 'Doctor'} Account
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
