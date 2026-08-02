import React from 'react'
import './FeaturesSection.css'

const features = [
  {
    id: 'auto-booking',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="4" width="18" height="18" rx="3"/>
        <path d="M16 2v4M8 2v4M3 10h18"/>
        <path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/>
      </svg>
    ),
    color: '#00d4ff',
    title: 'Automated Appointment Booking',
    description: 'Patients book 24/7 through web or SMS. AI checks doctor availability in real-time and instantly confirms appointments.',
    tags: ['Real-time', '24/7 Access', 'SMS/Web'],
  },
  {
    id: 'smart-doctor',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/>
        <path d="M16 3H8a2 2 0 0 0-2 2v2h12V5a2 2 0 0 0-2-2z"/>
        <path d="M12 12v4M10 14h4"/>
      </svg>
    ),
    color: '#06ffa5',
    title: 'Smart Doctor Assignment',
    description: 'AI matches patients to the right specialist based on symptoms, doctor specialty, location, and availability.',
    tags: ['AI Matching', 'Specialization', 'Smart Triage'],
  },
  {
    id: 'patient-records',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="16" y1="13" x2="8" y2="13"/>
        <line x1="16" y1="17" x2="8" y2="17"/>
        <polyline points="10 9 9 9 8 9"/>
      </svg>
    ),
    color: '#7c3aed',
    title: 'Patient Pre-Information',
    description: 'Collect symptoms, medical history, insurance info, and photos before the visit. Doctors see everything upfront.',
    tags: ['Medical History', 'Insurance', 'Pre-screening'],
  },
  {
    id: 'doctor-dashboard',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
      </svg>
    ),
    color: '#ff6b6b',
    title: "Doctor's Live Dashboard",
    description: 'Doctors view their full schedule, patient queue, pre-visit notes, and can update status — all in one clean view.',
    tags: ['Queue Mgmt', 'Live Updates', 'Notes'],
  },
  {
    id: 'reminders',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
        <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
      </svg>
    ),
    color: '#fbbf24',
    title: 'Automated Reminders',
    description: 'Smart reminders sent via SMS, email, or push notifications to reduce no-shows by up to 60%.',
    tags: ['SMS', 'Email', 'Push Alerts'],
  },
  {
    id: 'analytics',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <line x1="18" y1="20" x2="18" y2="10"/>
        <line x1="12" y1="20" x2="12" y2="4"/>
        <line x1="6" y1="20" x2="6" y2="14"/>
        <line x1="2" y1="20" x2="22" y2="20"/>
      </svg>
    ),
    color: '#00d4ff',
    title: 'Clinic Analytics',
    description: 'Track appointment trends, peak hours, no-show rates, and revenue — with beautiful reports for admins.',
    tags: ['Reports', 'Insights', 'Export'],
  },
]

const FeaturesSection = () => {
  return (
    <section className="section features" id="features" aria-labelledby="features-title">
      <div className="container">
        <div className="section-header">
          <div className="section-label">Core Features</div>
          <h2 className="section-title" id="features-title">
            Everything Your Clinic{' '}
            <span className="gradient-text">Needs to Thrive</span>
          </h2>
          <p className="section-subtitle">
            From automated booking to real-time doctor dashboards — MediCare handles the administrative
            burden so your team can focus on patient care.
          </p>
        </div>

        <div className="features__grid">
          {features.map((feature, index) => (
            <FeatureCard key={feature.id} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </section>
  )
}

const FeatureCard = ({ feature, index }) => (
  <article
    className="feature-card"
    id={`feature-${feature.id}`}
    style={{ '--feature-color': feature.color, animationDelay: `${index * 0.08}s` }}
    aria-label={feature.title}
  >
    <div className="feature-card__icon-wrap" style={{ background: `${feature.color}18` }}>
      <div className="feature-card__icon" style={{ color: feature.color }}>
        {feature.icon}
      </div>
    </div>
    <h3 className="feature-card__title">{feature.title}</h3>
    <p className="feature-card__desc">{feature.description}</p>
    <div className="feature-card__tags">
      {feature.tags.map(tag => (
        <span key={tag} className="feature-card__tag" style={{ color: feature.color, borderColor: `${feature.color}40`, background: `${feature.color}10` }}>
          {tag}
        </span>
      ))}
    </div>
    <div className="feature-card__hover-line" style={{ background: feature.color }}></div>
  </article>
)

export default FeaturesSection
