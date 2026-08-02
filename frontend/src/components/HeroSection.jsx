import React, { useEffect, useRef } from 'react'
import './HeroSection.css'

const HeroSection = () => {
  const statsRef = useRef(null)

  const stats = [
    { value: '50K+', label: 'Appointments Booked' },
    { value: '1,200+', label: 'Doctors Onboarded' },
    { value: '98%', label: 'Patient Satisfaction' },
    { value: '3 min', label: 'Avg Booking Time' },
  ]

  return (
    <section className="hero" id="home" aria-label="Hero section">
      {/* Animated background elements */}
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__bg-orb hero__bg-orb--1"></div>
        <div className="hero__bg-orb hero__bg-orb--2"></div>
        <div className="hero__bg-orb hero__bg-orb--3"></div>
        <div className="hero__bg-grid"></div>
      </div>

      <div className="container hero__inner">
        {/* Left Content */}
        <div className="hero__content">
          <div className="badge badge-primary hero__badge animate-fade-in-up">
            <span className="hero__badge-dot" aria-hidden="true"></span>
            AI-Powered Healthcare Platform
          </div>

          <h1 className="hero__title animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
            Smart Medical{' '}
            <span className="gradient-text">Receptionist</span>{' '}
            at Your Fingertips
          </h1>

          <p className="hero__subtitle animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            Automate appointment booking, intelligent doctor assignment, and real-time patient management —
            all in one seamless platform designed for modern healthcare.
          </p>

          <div className="hero__actions animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
            <a href="#get-started" className="btn btn-primary btn-lg" id="hero-get-started-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>
              </svg>
              Get Started Free
            </a>
            <a href="#how-it-works" className="btn btn-secondary btn-lg" id="hero-demo-btn">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10"/>
                <polygon points="10 8 16 12 10 16 10 8"/>
              </svg>
              Watch Demo
            </a>
          </div>

          {/* Trust Indicators */}
          <div className="hero__trust animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <div className="hero__avatars" aria-label="Trusted by medical professionals">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="hero__avatar" style={{ background: `hsl(${i * 50 + 180}, 70%, 45%)` }}>
                  {['DR', 'MD', 'NP', 'PA'][i - 1]}
                </div>
              ))}
            </div>
            <div className="hero__trust-text">
              <div className="hero__stars" aria-label="5 star rating">★★★★★</div>
              <span>Trusted by <strong>5,000+</strong> medical professionals</span>
            </div>
          </div>
        </div>

        {/* Right Visual — Dashboard Preview */}
        <div className="hero__visual animate-fade-in-up" style={{ animationDelay: '0.2s' }} aria-hidden="true">
          <div className="hero__dashboard">
            <DashboardPreview />
          </div>
          {/* Floating Cards */}
          <div className="hero__float-card hero__float-card--top">
            <div className="hero__float-icon">✅</div>
            <div>
              <p className="hero__float-title">Appointment Confirmed</p>
              <p className="hero__float-sub">Dr. Sarah Chen — 2:30 PM</p>
            </div>
          </div>
          <div className="hero__float-card hero__float-card--bottom">
            <div className="hero__float-icon">🤖</div>
            <div>
              <p className="hero__float-title">AI Doctor Matched</p>
              <p className="hero__float-sub">Cardiology — Best match</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="hero__stats" ref={statsRef}>
        <div className="container">
          <div className="hero__stats-grid">
            {stats.map((stat, i) => (
              <div key={i} className="hero__stat">
                <div className="hero__stat-value">{stat.value}</div>
                <div className="hero__stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

const DashboardPreview = () => (
  <div className="dashboard-preview">
    {/* Header */}
    <div className="dp-header">
      <div className="dp-header-left">
        <div className="dp-avatar">SC</div>
        <div>
          <div className="dp-name">Dr. Sarah Chen</div>
          <div className="dp-role">Cardiologist</div>
        </div>
      </div>
      <div className="dp-status">
        <span className="dp-dot"></span> Online
      </div>
    </div>

    {/* Today's Queue */}
    <div className="dp-section-label">Today's Appointments</div>
    <div className="dp-appointments">
      {[
        { time: '9:00 AM', name: 'John Miller', type: 'Checkup', color: '#00d4ff' },
        { time: '10:30 AM', name: 'Aisha Khan', type: 'Follow-up', color: '#06ffa5' },
        { time: '2:00 PM', name: 'Robert Lee', type: 'Consultation', color: '#7c3aed' },
      ].map((apt, i) => (
        <div key={i} className="dp-apt">
          <div className="dp-apt-time">{apt.time}</div>
          <div className="dp-apt-bar" style={{ background: apt.color }}></div>
          <div className="dp-apt-info">
            <span className="dp-apt-name">{apt.name}</span>
            <span className="dp-apt-type">{apt.type}</span>
          </div>
          <div className="dp-apt-badge" style={{ color: apt.color }}>●</div>
        </div>
      ))}
    </div>

    {/* Mini Chart */}
    <div className="dp-chart">
      <div className="dp-chart-label">Weekly Appointments</div>
      <div className="dp-bars">
        {[60, 85, 45, 90, 70, 55, 80].map((h, i) => (
          <div key={i} className="dp-bar-wrap">
            <div className="dp-bar" style={{ height: `${h}%` }}></div>
            <span className="dp-bar-day">{['M','T','W','T','F','S','S'][i]}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
)

export default HeroSection
