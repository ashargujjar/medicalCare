import React, { useState } from 'react'
import './auth.css'

/* ── Shared Logo ── */
export const AuthLogo = ({ onClick }) => (
  <button className="auth-page__logo" onClick={onClick} aria-label="Go to MediCare home">
    <div className="auth-page__logo-icon" aria-hidden="true">
      <svg width="36" height="36" viewBox="0 0 32 32" fill="none">
        <rect width="32" height="32" rx="10" fill="url(#alogo-grad)" />
        <path d="M16 7v18M7 16h18" stroke="#050d1a" strokeWidth="3.5" strokeLinecap="round"/>
        <defs>
          <linearGradient id="alogo-grad" x1="0" y1="0" x2="32" y2="32">
            <stop stopColor="#00d4ff"/>
            <stop offset="1" stopColor="#06ffa5"/>
          </linearGradient>
        </defs>
      </svg>
    </div>
    <span className="auth-page__logo-text">
      Medi<span className="gradient-text">Care</span>
    </span>
  </button>
)

/* ── Left Panel ── */
export const AuthPanel = ({ headline, sub, features, children }) => (
  <aside className="auth-page__panel">
    <div className="auth-page__panel-bg" aria-hidden="true">
      <div className="auth-page__panel-orb auth-page__panel-orb--1"></div>
      <div className="auth-page__panel-orb auth-page__panel-orb--2"></div>
      <div className="auth-page__panel-orb auth-page__panel-orb--3"></div>
      <div className="auth-page__panel-grid"></div>
    </div>
    {children}
    <div className="auth-page__panel-content">
      <div>
        <h2 className="auth-page__panel-headline">
          {headline}
        </h2>
        <p className="auth-page__panel-sub" style={{ marginTop: '1rem' }}>{sub}</p>
      </div>
      {features && (
        <div className="auth-page__panel-features">
          {features.map((f, i) => (
            <div key={i} className="auth-page__panel-feature">
              <div className="auth-page__panel-feature-icon" style={{ background: `${f.color}18` }}>
                {f.icon}
              </div>
              <div className="auth-page__panel-feature-text">
                <strong>{f.title}</strong>
                {f.desc}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
    <p className="auth-page__panel-footer">
      © 2026 MediCare Inc. · Trusted by 1,200+ clinics
    </p>
  </aside>
)

/* ── Input Field ── */
export const InputField = ({
  id, label, type = 'text', placeholder, icon, value,
  onChange, error, required, hint
}) => {
  const [showPwd, setShowPwd] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (showPwd ? 'text' : 'password') : type

  return (
    <div className="auth-form__group">
      <label className="auth-form__label" htmlFor={id}>
        {label}{required && <span aria-hidden="true">*</span>}
      </label>
      <div className="auth-form__input-wrap">
        {icon && (
          <span className="auth-form__input-icon" aria-hidden="true">{icon}</span>
        )}
        <input
          id={id}
          type={inputType}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          className={`auth-form__input ${error ? 'auth-form__input--error' : ''}`}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          aria-invalid={!!error}
          autoComplete={isPassword ? 'new-password' : undefined}
        />
        {isPassword && (
          <button
            type="button"
            className="auth-form__password-toggle"
            onClick={() => setShowPwd(!showPwd)}
            aria-label={showPwd ? 'Hide password' : 'Show password'}
          >
            {showPwd ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/>
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/>
                <line x1="1" y1="1" x2="23" y2="23"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </button>
        )}
      </div>
      {error && (
        <p className="auth-form__error" id={`${id}-error`} role="alert">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
          {error}
        </p>
      )}
    </div>
  )
}

/* ── Password Strength Meter ── */
export const PasswordStrength = ({ password }) => {
  const getStrength = (pwd) => {
    if (!pwd) return { score: 0, label: '' }
    let score = 0
    if (pwd.length >= 8) score++
    if (/[A-Z]/.test(pwd)) score++
    if (/[0-9]/.test(pwd)) score++
    if (/[^A-Za-z0-9]/.test(pwd)) score++
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong']
    return { score, label: labels[score] }
  }

  const { score, label } = getStrength(password)
  const levels = ['weak', 'fair', 'good', 'strong']

  if (!password) return null

  return (
    <div className="auth-form__strength">
      <div className="auth-form__strength-bars" role="meter" aria-valuenow={score} aria-valuemin={0} aria-valuemax={4} aria-label="Password strength">
        {[1, 2, 3, 4].map((n) => (
          <div
            key={n}
            className={`auth-form__strength-bar ${n <= score ? `auth-form__strength-bar--filled-${levels[score - 1]}` : ''}`}
          />
        ))}
      </div>
      <p className="auth-form__strength-label">{score > 0 && `Password strength: ${label}`}</p>
    </div>
  )
}

/* ── Terms Checkbox ── */
export const TermsCheckbox = ({ checked, onToggle, id }) => (
  <label className="auth-form__terms" htmlFor={id}>
    <div
      className={`auth-form__checkbox ${checked ? 'auth-form__checkbox--checked' : ''}`}
      onClick={onToggle}
      role="checkbox"
      aria-checked={checked}
      tabIndex={0}
      onKeyDown={(e) => e.key === ' ' && onToggle()}
    >
      {checked && (
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
          <path d="M2 6l3 3 5-5" stroke="#050d1a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      )}
    </div>
    <input type="checkbox" id={id} checked={checked} onChange={onToggle} className="sr-only" style={{ position: 'absolute', opacity: 0, width: 0, height: 0 }} />
    <span className="auth-form__terms-text">
      I agree to the <a href="#" onClick={e => e.preventDefault()}>Terms of Service</a> and{' '}
      <a href="#" onClick={e => e.preventDefault()}>Privacy Policy</a>
    </span>
  </label>
)

/* ── Success Screen ── */
export const SuccessScreen = ({ title, description, onAction, actionLabel }) => (
  <div className="auth-form__success">
    <div className="auth-form__success-icon" aria-hidden="true">
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#06ffa5" strokeWidth="2.5">
        <polyline points="20 6 9 17 4 12"/>
      </svg>
    </div>
    <div>
      <h3 className="auth-form__success-title">{title}</h3>
      <p className="auth-form__success-desc" style={{ marginTop: '0.5rem' }}>{description}</p>
    </div>
    <button className="btn btn-primary btn-lg" style={{ width: '100%', justifyContent: 'center' }} onClick={onAction}>
      {actionLabel}
    </button>
  </div>
)
