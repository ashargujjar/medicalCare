import React from 'react'
import './HowItWorks.css'

const steps = [
  {
    id: 'step-register',
    number: '01',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
        <line x1="19" y1="8" x2="19" y2="14"/>
        <line x1="22" y1="11" x2="16" y2="11"/>
      </svg>
    ),
    title: 'Patient Registers',
    description: 'Patient visits the portal or calls in. Our system collects name, contact, symptoms, and medical history quickly.',
    color: '#00d4ff',
  },
  {
    id: 'step-book',
    number: '02',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="4" width="18" height="18" rx="3"/>
        <path d="M16 2v4M8 2v4M3 10h18"/>
        <path d="M8 15l2 2 4-4"/>
      </svg>
    ),
    title: 'Appointment Booked',
    description: 'AI checks real-time availability and suggests the best slots. Patient confirms and instantly gets a booking ID.',
    color: '#06ffa5',
  },
  {
    id: 'step-match',
    number: '03',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="10"/>
        <path d="M12 8v4l2 2"/>
        <path d="M17 12h2M5 12H3M12 17v2M12 3v2"/>
      </svg>
    ),
    title: 'AI Assigns Doctor',
    description: 'Our algorithm matches the patient with the best-fit specialist based on symptoms, availability, and expertise.',
    color: '#7c3aed',
  },
  {
    id: 'step-prepare',
    number: '04',
    icon: (
      <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <path d="M14 2v6h6"/>
        <path d="M12 12v6M9 15h6"/>
      </svg>
    ),
    title: 'Doctor Reviews Info',
    description: 'Before the visit, the doctor sees all pre-submitted patient data, notes, and history — ready to provide personalized care.',
    color: '#ff6b6b',
  },
]

const HowItWorks = () => {
  return (
    <section className="section how-it-works" id="how-it-works" aria-labelledby="how-it-works-title">
      <div className="container">
        <div className="section-header">
          <div className="section-label">How It Works</div>
          <h2 className="section-title" id="how-it-works-title">
            From Inquiry to{' '}
            <span className="gradient-text-purple">Appointment in Minutes</span>
          </h2>
          <p className="section-subtitle">
            A seamless 4-step process that replaces hours of phone calls, paperwork,
            and coordination with instant, automated healthcare management.
          </p>
        </div>

        {/* Steps */}
        <div className="hiw__steps">
          {steps.map((step, index) => (
            <div key={step.id} className="hiw__step-wrap">
              <div className="hiw__step" id={step.id}>
                <div className="hiw__step-number" style={{ color: step.color, borderColor: `${step.color}30`, background: `${step.color}10` }}>
                  {step.number}
                </div>
                <div className="hiw__step-icon-wrap" style={{ background: `${step.color}15`, border: `1px solid ${step.color}30` }}>
                  <div style={{ color: step.color }}>{step.icon}</div>
                </div>
                <h3 className="hiw__step-title">{step.title}</h3>
                <p className="hiw__step-desc">{step.description}</p>
              </div>
              {index < steps.length - 1 && (
                <div className="hiw__connector" aria-hidden="true">
                  <div className="hiw__connector-line"></div>
                  <div className="hiw__connector-arrow">›</div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="hiw__cta">
          <div className="hiw__cta-card">
            <div className="hiw__cta-content">
              <h3 className="hiw__cta-title">Ready to Transform Your Clinic?</h3>
              <p className="hiw__cta-desc">Join 1,200+ clinics already saving 10+ hours per week with MediCare.</p>
            </div>
            <div className="hiw__cta-actions">
              <a href="#get-started" className="btn btn-primary btn-lg" id="hiw-cta-btn">
                Start for Free
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </a>
              <a href="#pricing" className="btn btn-secondary btn-lg" id="hiw-pricing-btn">View Pricing</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HowItWorks
