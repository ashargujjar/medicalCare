import React from 'react'
import Navbar from '../components/Navbar'
import HeroSection from '../components/HeroSection'
import FeaturesSection from '../components/FeaturesSection'
import HowItWorks from '../components/HowItWorks'
import DoctorsSection from '../components/DoctorsSection'
import TestimonialsSection from '../components/TestimonialsSection'
import Footer from '../components/Footer'

const HomePage = ({ navigate }) => {
  return (
    <>
      <Navbar navigate={navigate} />
      <main>
        <HeroSection navigate={navigate} />
        <FeaturesSection />
        <HowItWorks navigate={navigate} />
        <DoctorsSection navigate={navigate} />
        <TestimonialsSection />
      </main>
      <Footer navigate={navigate} />
    </>
  )
}

export default HomePage
