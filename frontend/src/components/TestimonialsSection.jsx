import React from 'react'
import './TestimonialsSection.css'

const testimonials = [
  {
    id: 'test-1',
    name: 'Dr. Amanda Brooks',
    role: 'Head of Cardiology, City Hospital',
    initials: 'AB',
    color: '#00d4ff',
    rating: 5,
    quote: "MediCare completely transformed how we handle patient intake. Our no-show rate dropped by 65% and the AI matching is incredibly accurate. I can't imagine going back to the old way.",
  },
  {
    id: 'test-2',
    name: 'Michael Torres',
    role: 'Clinic Administrator, Wellness Center',
    initials: 'MT',
    color: '#7c3aed',
    rating: 5,
    quote: "We went from 3 full-time receptionists to running a 200-patient/day clinic with just 1 admin using MediCare. The automation is seamless and patients love the booking experience.",
  },
  {
    id: 'test-3',
    name: 'Priya Sharma',
    role: 'Patient, Software Engineer',
    initials: 'PS',
    color: '#06ffa5',
    rating: 5,
    quote: "Booking an appointment used to take 20 minutes on the phone. With MediCare I was booked with the right specialist in under 3 minutes. The pre-visit form saved so much time at the clinic.",
  },
  {
    id: 'test-4',
    name: 'Dr. James Okafor',
    role: 'General Practitioner, Family Care',
    initials: 'JO',
    color: '#ff6b6b',
    rating: 5,
    quote: "Having all patient info before the appointment means I walk in prepared. MediCare gives me a complete snapshot — history, symptoms, everything. My consultation quality has skyrocketed.",
  },
  {
    id: 'test-5',
    name: 'Sarah Mitchell',
    role: 'Practice Manager, Ortho Clinic',
    initials: 'SM',
    color: '#fbbf24',
    rating: 5,
    quote: "The analytics dashboard alone is worth it. We can now see peak hours, cancellation patterns, and revenue forecasts. MediCare pays for itself in the first week.",
  },
  {
    id: 'test-6',
    name: 'Carlos Mendez',
    role: 'Patient, Business Owner',
    initials: 'CM',
    color: '#00d4ff',
    rating: 5,
    quote: "I travel a lot and MediCare let me book with a specialist across the city while I was on a flight. Got a confirmation SMS, reminders, everything. This is what modern healthcare should be.",
  },
]

const TestimonialsSection = () => {
  return (
    <section className="section testimonials" id="testimonials" aria-labelledby="testimonials-title">
      <div className="container">
        <div className="section-header">
          <div className="section-label">Testimonials</div>
          <h2 className="section-title" id="testimonials-title">
            Loved by Doctors,{' '}
            <span className="gradient-text">Patients & Admins</span>
          </h2>
          <p className="section-subtitle">
            Thousands of healthcare professionals and patients trust MediCare
            to deliver exceptional experiences every day.
          </p>
        </div>

        <div className="testimonials__grid">
          {testimonials.map((t, i) => (
            <TestimonialCard key={t.id} testimonial={t} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

const TestimonialCard = ({ testimonial: t, index }) => (
  <article
    className={`testimonial-card ${index === 1 ? 'testimonial-card--featured' : ''}`}
    id={t.id}
    aria-label={`Testimonial from ${t.name}`}
  >
    {/* Stars */}
    <div className="testimonial-card__stars" aria-label={`5 star rating`}>
      {'★'.repeat(t.rating)}
    </div>

    {/* Quote */}
    <blockquote className="testimonial-card__quote">
      "{t.quote}"
    </blockquote>

    {/* Author */}
    <div className="testimonial-card__author">
      <div className="testimonial-card__avatar" style={{ background: `linear-gradient(135deg, ${t.color}, ${t.color}88)` }}>
        {t.initials}
      </div>
      <div className="testimonial-card__author-info">
        <p className="testimonial-card__name">{t.name}</p>
        <p className="testimonial-card__role">{t.role}</p>
      </div>
    </div>

    <div className="testimonial-card__quote-mark" aria-hidden="true">"</div>
  </article>
)

export default TestimonialsSection
