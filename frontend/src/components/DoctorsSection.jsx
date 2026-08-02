import React from 'react'
import './DoctorsSection.css'

const doctors = [
  {
    id: 'dr-chen',
    name: 'Dr. Sarah Chen',
    specialty: 'Cardiologist',
    experience: '15 years',
    rating: 4.9,
    reviews: 312,
    available: true,
    initials: 'SC',
    color: '#00d4ff',
    tags: ['Heart Disease', 'ECG', 'Hypertension'],
    nextSlot: 'Today, 2:30 PM',
  },
  {
    id: 'dr-patel',
    name: 'Dr. Rajan Patel',
    specialty: 'Neurologist',
    experience: '12 years',
    rating: 4.8,
    reviews: 247,
    available: true,
    initials: 'RP',
    color: '#7c3aed',
    tags: ['Migraines', 'Seizures', 'Memory'],
    nextSlot: 'Today, 4:00 PM',
  },
  {
    id: 'dr-johnson',
    name: 'Dr. Lisa Johnson',
    specialty: 'Pediatrician',
    experience: '18 years',
    rating: 5.0,
    reviews: 489,
    available: false,
    initials: 'LJ',
    color: '#06ffa5',
    tags: ['Child Care', 'Vaccines', 'Growth'],
    nextSlot: 'Tomorrow, 9:00 AM',
  },
  {
    id: 'dr-hussain',
    name: 'Dr. Omar Hussain',
    specialty: 'Orthopedic',
    experience: '10 years',
    rating: 4.7,
    reviews: 198,
    available: true,
    initials: 'OH',
    color: '#ff6b6b',
    tags: ['Bones', 'Sports Injury', 'Joint Care'],
    nextSlot: 'Today, 3:15 PM',
  },
]

const DoctorsSection = () => {
  return (
    <section className="section doctors" id="doctors" aria-labelledby="doctors-title">
      <div className="container">
        <div className="section-header">
          <div className="section-label">Our Specialists</div>
          <h2 className="section-title" id="doctors-title">
            Meet the{' '}
            <span className="gradient-text">Expert Doctors</span>
          </h2>
          <p className="section-subtitle">
            Top-rated specialists across all major fields, instantly bookable through MediCare's
            smart assignment system.
          </p>
        </div>

        <div className="doctors__grid">
          {doctors.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} />
          ))}
        </div>

        <div className="doctors__footer">
          <p className="doctors__footer-text">
            + 1,200 more specialists available across 40+ departments
          </p>
          <a href="#get-started" className="btn btn-secondary" id="view-all-doctors-btn">View All Doctors</a>
        </div>
      </div>
    </section>
  )
}

const StarRating = ({ rating }) => {
  const full = Math.floor(rating)
  const hasHalf = rating % 1 >= 0.5

  return (
    <div className="star-rating" aria-label={`Rating: ${rating} out of 5`}>
      {[...Array(5)].map((_, i) => (
        <svg key={i} width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"
          fill={i < full ? '#fbbf24' : (i === full && hasHalf ? 'url(#half)' : 'none')}
          stroke="#fbbf24" strokeWidth="1.5">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
        </svg>
      ))}
      <span className="star-rating__value">{rating}</span>
    </div>
  )
}

const DoctorCard = ({ doctor }) => (
  <article
    className="doctor-card"
    id={`doctor-${doctor.id}`}
    aria-label={`${doctor.name}, ${doctor.specialty}`}
    style={{ '--doctor-color': doctor.color }}
  >
    {/* Availability badge */}
    <div className={`doctor-card__avail ${doctor.available ? 'doctor-card__avail--available' : 'doctor-card__avail--busy'}`}>
      <span className="doctor-card__avail-dot"></span>
      {doctor.available ? 'Available' : 'Busy Today'}
    </div>

    {/* Avatar */}
    <div className="doctor-card__avatar-wrap">
      <div className="doctor-card__avatar" style={{ background: `linear-gradient(135deg, ${doctor.color}, ${doctor.color}88)` }}>
        {doctor.initials}
      </div>
      <div className="doctor-card__avatar-ring" style={{ borderColor: `${doctor.color}40` }}></div>
    </div>

    {/* Info */}
    <div className="doctor-card__info">
      <h3 className="doctor-card__name">{doctor.name}</h3>
      <p className="doctor-card__specialty" style={{ color: doctor.color }}>{doctor.specialty}</p>
      <p className="doctor-card__experience">{doctor.experience} experience</p>
    </div>

    {/* Rating */}
    <div className="doctor-card__rating">
      <StarRating rating={doctor.rating} />
      <span className="doctor-card__reviews">({doctor.reviews} reviews)</span>
    </div>

    {/* Tags */}
    <div className="doctor-card__tags">
      {doctor.tags.map(tag => (
        <span key={tag} className="doctor-card__tag">{tag}</span>
      ))}
    </div>

    {/* Next Slot */}
    <div className="doctor-card__slot">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/>
        <polyline points="12 6 12 12 16 14"/>
      </svg>
      Next: {doctor.nextSlot}
    </div>

    {/* Book Button */}
    <button
      className="btn btn-primary doctor-card__btn"
      id={`book-${doctor.id}-btn`}
      disabled={!doctor.available}
      style={doctor.available ? { background: `linear-gradient(135deg, ${doctor.color}, ${doctor.color}cc)` } : {}}
      aria-label={`Book appointment with ${doctor.name}`}
    >
      {doctor.available ? 'Book Appointment' : 'Join Waitlist'}
    </button>

    <div className="doctor-card__hover-bg" style={{ background: doctor.color }}></div>
  </article>
)

export default DoctorsSection
