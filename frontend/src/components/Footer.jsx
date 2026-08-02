import React from 'react'
import './Footer.css'

const Footer = ({ navigate }) => {
  const year = new Date().getFullYear()

  const links = {
    Product: ['Features', 'How It Works', 'Pricing', 'Integrations', 'Changelog'],
    Doctors: ['Join as Doctor', 'Dashboard', 'Patient Queue', 'Analytics', 'Support'],
    Patients: ['Book Appointment', 'Find Doctors', 'Medical Records', 'Reminders', 'Help Center'],
    Company: ['About Us', 'Blog', 'Careers', 'Privacy Policy', 'Terms of Service'],
  }

  return (
    <footer className="footer" role="contentinfo">
      <div className="container">
        <div className="footer__top">
          {/* Brand */}
          <div className="footer__brand">
            <button className="footer__logo" onClick={() => navigate('home')} aria-label="MediCare home">
              <svg width="36" height="36" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <rect width="32" height="32" rx="10" fill="url(#footer-logo-grad)" />
                <path d="M16 7v18M7 16h18" stroke="#050d1a" strokeWidth="3.5" strokeLinecap="round"/>
                <defs>
                  <linearGradient id="footer-logo-grad" x1="0" y1="0" x2="32" y2="32">
                    <stop stopColor="#00d4ff"/>
                    <stop offset="1" stopColor="#06ffa5"/>
                  </linearGradient>
                </defs>
              </svg>
              <span className="footer__logo-text">Medi<span className="gradient-text">Care</span></span>
            </button>
            <p className="footer__tagline">
              AI-powered medical receptionist that automates appointments,
              assigns doctors, and delivers seamless patient care — 24/7.
            </p>
            <div className="footer__badges">
              <span className="footer__badge">HIPAA Compliant</span>
              <span className="footer__badge">ISO 27001</span>
              <span className="footer__badge">256-bit SSL</span>
            </div>
            {/* Social Links */}
            <div className="footer__socials">
              {[
                { label: 'Twitter', icon: 'M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z' },
                { label: 'LinkedIn', icon: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2z M4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4z' },
                { label: 'GitHub', icon: 'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22' },
              ].map(({ label, icon }) => (
                <a key={label} href="#" className="footer__social-link" aria-label={label}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={icon}/>
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Link Columns */}
          <nav className="footer__links" aria-label="Footer navigation">
            {Object.entries(links).map(([category, items]) => (
              <div key={category} className="footer__link-col">
                <h3 className="footer__link-heading">{category}</h3>
                <ul role="list">
                  {items.map(item => (
                    <li key={item}>
                      <a href="#" className="footer__link" onClick={e => e.preventDefault()}>{item}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        {/* Divider */}
        <div className="footer__divider"></div>

        {/* Bottom Bar */}
        <div className="footer__bottom">
          <p className="footer__copy">© {year} MediCare Inc. All rights reserved.</p>
          <div className="footer__bottom-links">
            <a href="#" className="footer__bottom-link" onClick={e => e.preventDefault()}>Privacy</a>
            <a href="#" className="footer__bottom-link" onClick={e => e.preventDefault()}>Terms</a>
            <a href="#" className="footer__bottom-link" onClick={e => e.preventDefault()}>Cookies</a>
            <a href="#" className="footer__bottom-link" onClick={e => e.preventDefault()}>Sitemap</a>
          </div>
          <div className="footer__auth-links">
            <button className="btn btn-secondary btn-sm" id="footer-login-btn" onClick={() => navigate('login')}>Log In</button>
            <button className="btn btn-primary btn-sm" id="footer-signup-btn" onClick={() => navigate('patient-signup')}>Sign Up Free</button>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
