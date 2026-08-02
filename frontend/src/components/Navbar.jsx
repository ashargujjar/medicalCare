import React, { useState, useEffect } from 'react'
import './Navbar.css'

const Navbar = ({ navigate = () => {} }) => {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Doctors', href: '#doctors' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Testimonials', href: '#testimonials' },
  ]

  return (
    <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`} role="navigation" aria-label="Main navigation">
      <div className="container navbar__inner">
        {/* Logo */}
        <button onClick={() => navigate('home')} className="navbar__logo" aria-label="MediCare home" style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
          <div className="navbar__logo-icon" aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
              <rect width="32" height="32" rx="10" fill="url(#logo-grad)" />
              <path d="M16 7v18M7 16h18" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round"/>
              <defs>
                <linearGradient id="logo-grad" x1="0" y1="0" x2="32" y2="32">
                  <stop stopColor="#5f7d65"/>
                  <stop offset="1" stopColor="#2c5d5e"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span className="navbar__logo-text">
            Medi<span className="gradient-text">Care</span>
          </span>
        </button>

        {/* Desktop Links */}
        <ul className="navbar__links" role="list">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a href={link.href} className="navbar__link">{link.label}</a>
            </li>
          ))}
        </ul>

        {/* CTA Buttons */}
        <div className="navbar__actions">
          <button onClick={() => navigate('login')} className="btn btn-secondary btn-sm" id="nav-login-btn">Log In</button>
          <button onClick={() => navigate('patient-signup')} className="btn btn-primary btn-sm" id="nav-get-started-btn">Get Started</button>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className={`navbar__hamburger ${menuOpen ? 'navbar__hamburger--open' : ''}`}
          onClick={() => setMenuOpen(!menuOpen)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
          id="mobile-menu-btn"
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>

      {/* Mobile Menu */}
      <div className={`navbar__mobile-menu ${menuOpen ? 'navbar__mobile-menu--open' : ''}`} aria-hidden={!menuOpen}>
        <ul role="list">
          {navLinks.map((link) => (
            <li key={link.label}>
              <a href={link.href} className="navbar__mobile-link" onClick={() => setMenuOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <div className="navbar__mobile-actions">
          <button onClick={() => { navigate('login'); setMenuOpen(false) }} className="btn btn-secondary" id="mobile-login-btn">Log In</button>
          <button onClick={() => { navigate('patient-signup'); setMenuOpen(false) }} className="btn btn-primary" id="mobile-get-started-btn">Get Started</button>
        </div>
      </div>
    </nav>
  )
}

export default Navbar
